import { IsEmail, IsString, IsOptional, IsEnum } from 'class-validator';
import { ManagerStatus } from '@prisma/client';

export class UpdateManagerDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEnum(ManagerStatus)
  status?: ManagerStatus;
}
