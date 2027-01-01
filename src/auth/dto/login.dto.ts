import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class LoginDto {
  @IsString()
  username: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  expiresInMins?: number;
}