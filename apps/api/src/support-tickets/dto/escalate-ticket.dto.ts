import { IsString, IsNotEmpty, IsOptional, MinLength, MaxLength, IsEnum } from 'class-validator';
import { TicketPriority } from '@prisma/client';

export class EscalateTicketDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(2000)
  escalationReason: string;

  @IsEnum(TicketPriority)
  priority: TicketPriority;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
