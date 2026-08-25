import { ApiProperty } from '@nestjs/swagger';
import { IsJWT } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ description: 'The refresh token, also sent as the bearer' })
  @IsJWT({ message: 'refreshToken must be a valid JWT' })
  refreshToken: string;
}
