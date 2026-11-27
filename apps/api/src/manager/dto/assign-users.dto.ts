import { IsString, IsArray, IsOptional } from 'class-validator';

export class AssignUsersDto {
  @IsArray()
  @IsString({ each: true })
  userIds: string[];

  @IsOptional()
  @IsString()
  notes?: string;
}

export class RemoveUserAssignmentDto {
  @IsString()
  userId: string;
}
