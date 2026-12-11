import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
  MinLength,
} from 'class-validator';

import { UserRole } from '../../common/enums/user.enums';

const assignableRoles = [UserRole.MANAGER, UserRole.FINANCE];

export class CreateUserDto {
  @ApiProperty({ example: 'Amina Belkacem' })
  @IsString()
  @IsNotEmpty({ message: 'name is required' })
  @MinLength(2, { message: 'name is too short' })
  name: string;

  @ApiProperty({ example: 'amina@example.com' })
  @IsEmail({}, { message: 'email must be a valid email address' })
  email: string;

  @ApiProperty({ example: '0550123456' })
  @IsString()
  @Length(10, 15, { message: 'phone must be between 10 and 15 characters' })
  phone: string;

  @ApiProperty({ example: 'StrongPass123!' })
  @IsString()
  @MinLength(8, { message: 'password must be at least 8 characters' })
  @Matches(/[A-Z]/, { message: 'password must contain an uppercase letter' })
  @Matches(/[0-9]/, { message: 'password must contain a number' })
  password: string;

  @ApiProperty({ enum: assignableRoles, example: UserRole.MANAGER })
  @IsIn(assignableRoles, { message: 'role must be a valid role' })
  role: UserRole;
}
