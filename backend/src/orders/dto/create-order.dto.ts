import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateOrderItemDto {
  @ApiProperty({ example: 'Blue mug' })
  @IsString()
  @IsNotEmpty()
  label: string;

  @ApiProperty({ example: 2, minimum: 1 })
  @IsInt()
  @Min(1, { message: 'quantity must be at least 1' })
  quantity: number;

  @ApiProperty({ example: 125000, description: 'Integer CENTIMES, never a decimal' })
  @IsInt({ message: 'unitPrice must be an integer number of centimes' })
  @Min(0)
  unitPrice: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'Amina Belkacem' })
  @IsString()
  @IsNotEmpty()
  customerName: string;

  @ApiProperty({ example: 'amina@example.com' })
  @IsEmail()
  customerEmail: string;

  @ApiProperty({ type: [CreateOrderItemDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'an order needs at least one item' })
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
