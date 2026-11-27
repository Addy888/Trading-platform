import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY } from '../decorators/check-permission.decorator';
import { ManagerService } from '../../manager/manager.service';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private managerService: ManagerService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permission = this.reflector.get<string>(
      PERMISSION_KEY,
      context.getHandler(),
    );

    if (!permission) {
      return true; // No permission required
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Only check permissions for MANAGER role
    if (user.role !== 'MANAGER') {
      throw new ForbiddenException('Only managers can access this resource');
    }

    // Check if manager has the required permission
    const hasPermission = await this.managerService.hasPermission(
      user.sub,
      permission,
    );

    if (!hasPermission) {
      throw new ForbiddenException(`Insufficient permissions: ${permission} required`);
    }

    return true;
  }
}
