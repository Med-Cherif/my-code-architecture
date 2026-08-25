import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Min, MinLength } from 'class-validator';

export class RefundPaymentDto {
  @ApiProperty({ example: 50000, description: 'Integer CENTIMES' })
  @IsInt({ message: 'amount must be an integer number of centimes' })
  @Min(1, { message: 'amount must be greater than zero' })
  amount: number;

  @ApiProperty({ example: 'Item returned damaged' })
  @IsString()
  @MinLength(5, { message: 'reason must be at least 5 characters' })
  reason: string;
}
