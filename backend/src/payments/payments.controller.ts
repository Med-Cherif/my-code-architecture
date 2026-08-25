import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { GetPaymentsDto } from './dto/get-payments.dto';
import { RefundPaymentDto } from './dto/refund-payment.dto';
import {
  ApiCapturePayment,
  ApiGetPaymentDetails,
  ApiGetPayments,
  ApiGetPaymentsStats,
  ApiRefundPayment,
} from './docs/payments.swagger';
import { Permissions } from '../permissions/decorators/permissions.decorator';
import { PermissionType } from '../permissions/permissions.constants';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  @ApiGetPayments()
  @Permissions(PermissionType.PAYMENTS_VIEW)
  getAll(@Query() query: GetPaymentsDto) {
    return this.paymentsService.getAll(query);
  }

  @Get('stats')
  @ApiGetPaymentsStats()
  @Permissions(PermissionType.PAYMENTS_VIEW)
  async getStats() {
    return {
      data: await this.paymentsService.getStats(),
    };
  }

  @Get(':id')
  @ApiGetPaymentDetails()
  @Permissions(PermissionType.PAYMENTS_VIEW)
  async getDetails(@Param('id', new ParseUUIDPipe()) id: string) {
    return {
      data: await this.paymentsService.getDetails({
        where: { id },
        relations: { order: true },
      }),
    };
  }

  @Post()
  @ApiCapturePayment()
  @Permissions(PermissionType.PAYMENTS_EDIT)
  async capture(@Body() body: CreatePaymentDto) {
    return {
      data: await this.paymentsService.capture(body),
    };
  }

  @Post(':id/refund')
  @ApiRefundPayment()
  @Permissions(PermissionType.PAYMENTS_EDIT)
  async refund(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: RefundPaymentDto,
  ) {
    return {
      data: await this.paymentsService.refund(id, body),
    };
  }
}
