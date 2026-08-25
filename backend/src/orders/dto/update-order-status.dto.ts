import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

import { OrderStatus } from '../../common/enums/order.enums';

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: OrderStatus })
  @IsEnum(OrderStatus, { message: 'status must be a valid order status' })
  status: OrderStatus;

  @ApiPropertyOptional({ example: 'Handed to the courier' })
  @IsOptional()
  @IsString()
  @MinLength(5, { message: 'reason must be at least 5 characters' })
  reason?: string;
}
