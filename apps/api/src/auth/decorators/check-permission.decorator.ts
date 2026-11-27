import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'permission';
export const CheckPermission = (permission: string) =>
  SetMetadata(PERMISSION_KEY, permission);
