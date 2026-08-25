import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, FindOneOptions, Repository } from 'typeorm';

import { OrdersService } from '../orders/orders.service';
import { Payment } from '../entity/payment.entity';
import { OrderStatus } from '../common/enums/order.enums';
import { PaymentStatus } from '../common/enums/payment.enums';
import { SearchParamsRule } from '../common/filter/filter.types';
import { filterWithFind } from '../common/filter/find-filter.utils';
import { generateReference } from '../common/utils/reference.utils';
import {
  PaymentNotFoundException,
  PaymentNotRefundableException,
  RefundAmountExceedsBalanceException,
} from '../exceptions/payment.exceptions';
import type { CreatePaymentDto } from './dto/create-payment.dto';
import type { GetPaymentsDto } from './dto/get-payments.dto';
import type { RefundPaymentDto } from './dto/refund-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    private readonly ordersService: OrdersService,
    private readonly dataSource: DataSource,
  ) {}

  async getDetails(options: FindOneOptions<Payment>): Promise<Payment> {
    const payment = await this.paymentRepository.findOne(options);

    if (!payment) throw new PaymentNotFoundException();

    return payment;
  }

  getAll(query: GetPaymentsDto) {
    return filterWithFind(
      this.paymentRepository,
      query as never,
      {
        filters: {
          status: { path: 'status', rule: SearchParamsRule.EQUALS },
          method: { path: 'method', rule: SearchParamsRule.EQUALS },
        },
        smartSearch: [
          { path: 'id', isId: true },
          { path: 'reference' },
          { path: 'order.reference' },
        ],
        sort: {
          allowed: ['createdAt', 'amount', 'reference'],
          default: { field: 'createdAt', order: 'DESC' },
        },
      },
      { relations: { order: true } },
    );
  }

  async getStats() {
    const captured = await this.sumAmount('amount', PaymentStatus.CAPTURED);
    const refunded = await this.sumAmount('refundedAmount');
    const failedCount = await this.paymentRepository.count({
      where: { status: PaymentStatus.FAILED },
    });

    return { captured, refunded, failedCount };
  }

  private async sumAmount(
    column: 'amount' | 'refundedAmount',
    status?: PaymentStatus,
  ): Promise<number> {
    const builder = this.paymentRepository
      .createQueryBuilder('payment')
      .select(`COALESCE(SUM(payment.${column}), 0)`, 'sum');

    if (status) builder.where('payment.status = :status', { status });

    const row = await builder.getRawOne<{ sum: string }>();

    return Number(row?.sum ?? 0);
  }

  async capture(dto: CreatePaymentDto): Promise<Payment> {
    const order = await this.ordersService.getDetails({
      where: { id: dto.orderId },
    });

    const payment = await this.dataSource.transaction(async (manager) => {
      const instance = manager.create(Payment, {
        reference: generateReference('PAY'),
        order: { id: order.id },
        amount: String(dto.amount),
        refundedAmount: '0',
        method: dto.method,
        status: PaymentStatus.CAPTURED,
        capturedAt: new Date(),
      });

      return manager.save(instance);
    });

    if (order.status === OrderStatus.PENDING) {
      await this.ordersService.transitionTo(order.id, OrderStatus.CONFIRMED, {
        reason: `Payment ${payment.reference} captured`,
      });
    }

    return payment;
  }

  async refund(paymentId: string, dto: RefundPaymentDto): Promise<Payment> {
    return this.dataSource.transaction(async (manager) => {
      const payment = await manager.findOne(Payment, {
        where: { id: paymentId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!payment) throw new PaymentNotFoundException();

      if (payment.status !== PaymentStatus.CAPTURED) {
        throw new PaymentNotRefundableException(payment.status);
      }

      const amount = Number(payment.amount);
      const alreadyRefunded = Number(payment.refundedAmount);
      const available = amount - alreadyRefunded;

      if (dto.amount > available) {
        throw new RefundAmountExceedsBalanceException(dto.amount, available);
      }

      const newRefundedTotal = alreadyRefunded + dto.amount;

      payment.refundedAmount = String(newRefundedTotal);

      if (newRefundedTotal === amount) {
        payment.status = PaymentStatus.REFUNDED;
      }

      return manager.save(payment);
    });
  }
}
