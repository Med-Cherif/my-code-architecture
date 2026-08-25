import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { OrdersService } from './orders.service';
import { CancelOrderDto } from './dto/cancel-order.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { GetOrdersDto } from './dto/get-orders.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import {
  ApiCancelOrder,
  ApiCreateOrder,
  ApiGetOrderDetails,
  ApiGetOrderStatusHistory,
  ApiGetOrders,
  ApiGetOrdersStats,
  ApiUpdateOrderStatus,
} from './docs/orders.swagger';
import { CurrentUserId } from '../auth/decorators/current-user.decorator';
import { Permissions } from '../permissions/decorators/permissions.decorator';
import { PermissionType } from '../permissions/permissions.constants';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiGetOrders()
  @Permissions(PermissionType.ORDERS_VIEW)
  getAll(@Query() query: GetOrdersDto) {
    return this.ordersService.getAll(query);
  }

  @Get('stats')
  @ApiGetOrdersStats()
  @Permissions(PermissionType.ORDERS_VIEW)
  async getStats() {
    return {
      data: await this.ordersService.getStats(),
    };
  }

  @Get(':id')
  @ApiGetOrderDetails()
  @Permissions(PermissionType.ORDERS_VIEW)
  async getDetails(@Param('id', new ParseUUIDPipe()) id: string) {
    return {
      data: await this.ordersService.getDetails({
        where: { id },
        relations: { items: true, payments: true },
      }),
    };
  }

  @Get(':id/history')
  @ApiGetOrderStatusHistory()
  @Permissions(PermissionType.ORDERS_VIEW)
  async getStatusHistory(@Param('id', new ParseUUIDPipe()) id: string) {
    return {
      data: await this.ordersService.getStatusHistory(id),
    };
  }

  @Post()
  @ApiCreateOrder()
  @Permissions(PermissionType.ORDERS_EDIT)
  async create(@Body() body: CreateOrderDto) {
    return {
      data: await this.ordersService.create(body),
    };
  }

  @Patch(':id/status')
  @ApiUpdateOrderStatus()
  @Permissions(PermissionType.ORDERS_EDIT)
  async updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: UpdateOrderStatusDto,
    @CurrentUserId() userId: string,
  ) {
    return {
      data: await this.ordersService.transitionTo(id, body.status, {
        reason: body.reason,
        changedById: userId,
      }),
    };
  }

  @Patch(':id/cancel')
  @ApiCancelOrder()
  @Permissions(PermissionType.ORDERS_EDIT)
  async cancel(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: CancelOrderDto,
    @CurrentUserId() userId: string,
  ) {
    return {
      data: await this.ordersService.cancel(id, body, userId),
    };
  }
}
