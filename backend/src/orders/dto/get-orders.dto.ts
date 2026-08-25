import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

import { PaginationDto } from '../../common/dto/pagination.dto';
import { OrderStatus } from '../../common/enums/order.enums';

export class GetOrdersDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Matches the reference, case-insensitively' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: OrderStatus })
  @IsOptional()
  @IsEnum(OrderStatus, { message: 'status must be a valid order status' })
  status?: OrderStatus;
}
