import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class RefreshTokenDto {
  @IsString()
  refreshToken: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  expiresInMins?: number;
}