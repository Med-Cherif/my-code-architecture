import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, FindOneOptions, Repository } from "typeorm";

import { Order } from "../entity/order.entity";
import { OrderItem } from "../entity/order-item.entity";
import { OrderStatusHistory } from "../entity/order-status-history.entity";
import {
  ORDER_STATUS_TRANSITIONS,
  OrderStatus,
} from "../common/enums/order.enums";
import { SearchParamsRule } from "../common/filter/filter.types";
import { filterWithFind } from "../common/filter/find-filter.utils";
import { generateReference } from "../common/utils/reference.utils";
import {
  OrderInvalidTransitionException,
  OrderNotCancellableException,
  OrderNotFoundException,
} from "../exceptions/order.exceptions";
import type { CancelOrderDto } from "./dto/cancel-order.dto";
import type { CreateOrderDto } from "./dto/create-order.dto";
import type { GetOrdersDto } from "./dto/get-orders.dto";

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderStatusHistory)
    private readonly historyRepository: Repository<OrderStatusHistory>,
    private readonly dataSource: DataSource,
  ) {}

  getAll(query: GetOrdersDto) {
    return filterWithFind(
      this.orderRepository,
      query as never,
      {
        filters: {
          status: { path: "status", rule: SearchParamsRule.EQUALS },
        },
        smartSearch: [
          { path: "id", isId: true },
          { path: "reference" },
          { path: "customerName" },
          { path: "customerEmail" },
        ],
        sort: {
          allowed: ["createdAt", "totalAmount", "reference"],
          default: { field: "createdAt", order: "DESC" },
        },
      },
      { relations: { items: true } },
    );
  }

  async getStats() {
    const [total, pending, delivered] = await Promise.all([
      this.orderRepository.count(),
      this.orderRepository.count({ where: { status: OrderStatus.PENDING } }),
      this.orderRepository.count({ where: { status: OrderStatus.DELIVERED } }),
    ]);

    const revenueRow = await this.orderRepository
      .createQueryBuilder("order")
      .select("COALESCE(SUM(order.totalAmount), 0)", "revenue")
      .where("order.status = :status", { status: OrderStatus.DELIVERED })
      .getRawOne<{ revenue: string }>();

    return {
      total,
      pending,
      delivered,
      revenue: Number(revenueRow?.revenue ?? 0),
    };
  }

  async getDetails(options: FindOneOptions<Order>) {
    const order = await this.orderRepository.findOne(options);

    if (!order) throw new OrderNotFoundException();

    return order;
  }

  getStatusHistory(orderId: string) {
    return this.historyRepository.find({
      where: { order: { id: orderId } },
      relations: { changedBy: true },
      order: { createdAt: "ASC" },
    });
  }

  async create(data: CreateOrderDto) {
    return this.dataSource.transaction(async (manager) => {
      const totalAmount = data.items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      );

      const instance = manager.create(Order, {
        reference: generateReference("ORD"),
        status: OrderStatus.PENDING,
        totalAmount: String(totalAmount),
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        items: data.items.map((item) =>
          manager.create(OrderItem, {
            label: item.label,
            quantity: item.quantity,
            unitPrice: String(item.unitPrice),
          }),
        ),
      });

      const order = await manager.save(instance);

      await manager.save(
        manager.create(OrderStatusHistory, {
          order: { id: order.id },
          status: OrderStatus.PENDING,
          reason: "Order created",
        }),
      );

      return order;
    });
  }

  async transitionTo(
    orderId: string,
    status: OrderStatus,
    options: { reason?: string; changedById?: string } = {},
  ) {
    return this.dataSource.transaction(async (manager) => {
      const order = await manager.findOne(Order, { where: { id: orderId } });

      if (!order) throw new OrderNotFoundException();

      const allowed = ORDER_STATUS_TRANSITIONS[order.status];

      if (!allowed.includes(status)) {
        throw new OrderInvalidTransitionException(
          order.status,
          status,
          allowed,
        );
      }

      order.status = status;
      const updated = await manager.save(order);

      await manager.save(
        manager.create(OrderStatusHistory, {
          order: { id: updated.id },
          status,
          reason: options.reason ?? null,
          changedBy: options.changedById ? { id: options.changedById } : null,
        }),
      );

      return updated;
    });
  }

  async cancel(orderId: string, data: CancelOrderDto, changedById: string) {
    const order = await this.getDetails({ where: { id: orderId } });

    if (
      !ORDER_STATUS_TRANSITIONS[order.status].includes(OrderStatus.CANCELLED)
    ) {
      throw new OrderNotCancellableException(order.status);
    }

    return this.transitionTo(orderId, OrderStatus.CANCELLED, {
      reason: data.reason,
      changedById,
    });
  }
}
