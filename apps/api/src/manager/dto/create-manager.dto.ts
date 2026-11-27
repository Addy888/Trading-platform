import { 
  IsEmail, 
  IsString, 
  MinLength, 
  IsOptional, 
  Matches,
  IsBoolean
} from 'class-validator';

export class CreateManagerDto {
  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  @MinLength(1)
  managerId: string; // e.g., MGR-001

  /**
   * Password Requirements:
   * - Minimum 8 characters
   * - At least one uppercase letter
   * - At least one lowercase letter
   * - At least one number
   * - At least one special character (!@#$%^&*)
   */
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[a-zA-Z\d!@#$%^&*]{8,}$/,
    {
      message: 'Password must contain uppercase, lowercase, number, and special character (!@#$%^&*)',
    },
  )
  password: string;

  @IsString()
  confirmPassword: string;

  /**
   * If true, Manager must change password on first login
   */
  @IsOptional()
  @IsBoolean()
  requirePasswordChange?: boolean;

  // Permissions to assign
  @IsOptional()
  permissions?: string[];
}

