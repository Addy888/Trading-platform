import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class AddInternalNoteDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(5000)
  note: string;
}
