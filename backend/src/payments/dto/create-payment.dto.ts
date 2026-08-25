import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsUUID, Min } from 'class-validator';

import { PaymentMethod } from '../../common/enums/payment.enums';

export class CreatePaymentDto {
  @ApiProperty()
  @IsUUID('4', { message: 'orderId must be a valid UUID' })
  orderId: string;

  @ApiProperty({ example: 250000, description: 'Integer CENTIMES' })
  @IsInt({ message: 'amount must be an integer number of centimes' })
  @Min(1, { message: 'amount must be greater than zero' })
  amount: number;

  @ApiProperty({ enum: PaymentMethod })
  @IsEnum(PaymentMethod, { message: 'method must be a valid payment method' })
  method: PaymentMethod;
}
