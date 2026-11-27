import { IsString } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  managerId: string;
}

export class ChangePasswordDto {
  @IsString()
  currentPassword: string;

  @IsString()
  newPassword: string;

  @IsString()
  confirmPassword: string;
}

export class FirstLoginPasswordDto {
  @IsString()
  tempPassword: string;

  @IsString()
  newPassword: string;

  @IsString()
  confirmPassword: string;
}
