import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

import { PaginationDto } from '../../common/dto/pagination.dto';
import { UserRole, UserStatus } from '../../common/enums/user.enums';

export class GetUsersDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Matches the name, case-insensitively' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: UserStatus })
  @IsOptional()
  @IsEnum(UserStatus, { message: 'status must be a valid user status' })
  status?: UserStatus;

  @ApiPropertyOptional({ enum: UserRole })
  @IsOptional()
  @IsEnum(UserRole, { message: 'role must be a valid role' })
  role?: UserRole;
}
