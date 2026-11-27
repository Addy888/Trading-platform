import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuid } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { CreateManagerDto } from './dto/create-manager.dto';
import { UpdateManagerDto } from './dto/update-manager.dto';
import { AssignUsersDto, RemoveUserAssignmentDto } from './dto/assign-users.dto';
import { UpdatePermissionsDto } from './dto/update-permissions.dto';
import { ResetPasswordDto, ChangePasswordDto, FirstLoginPasswordDto } from './dto/reset-password.dto';
import { Manager, ManagerStatus } from '@prisma/client';

// All available manager permissions
export const AVAILABLE_PERMISSIONS = [
  // User Management
  'VIEW_USERS',
  'EDIT_USER_PROFILE',
  'ACTIVATE_DEACTIVATE_USERS',
  'VIEW_USER_KYCS',
  'VIEW_USER_PAYOUTS',

  // Trading Account Management
  'VIEW_TRADING_ACCOUNTS',
  'VIEW_OPEN_POSITIONS',
  'VIEW_CLOSED_TRADES',
  'VIEW_PNL_REPORTS',
  'VIEW_ACCOUNT_ANALYTICS',

  // Support & Operations
  'MANAGE_SUPPORT_REQUESTS',
  'VIEW_NOTIFICATIONS',
  'SEND_NOTIFICATIONS_TO_USERS',

  // Sensitive (Disabled by default, only Super Admin grants)
  'CREATE_MANAGERS',
  'CREATE_ADMINS',
  'MODIFY_PLATFORM_SETTINGS',
  'MODIFY_TRADING_RULES',
  'EXECUTE_TRADES_ON_BEHALF',
  'MODIFY_USER_BALANCES',
  'CREDIT_DEBIT_ACCOUNTS',
  'BYPASS_RISK_RULES',
  'ACCESS_DATABASE_CREDENTIALS',
  'MODIFY_BROKER_CREDENTIALS',
];

// Sensitive permissions - must only be granted by Super Admin with explicit authorization
export const SENSITIVE_PERMISSIONS = [
  'CREATE_MANAGERS',
  'CREATE_ADMINS',
  'MODIFY_PLATFORM_SETTINGS',
  'MODIFY_TRADING_RULES',
  'EXECUTE_TRADES_ON_BEHALF',
  'MODIFY_USER_BALANCES',
  'CREDIT_DEBIT_ACCOUNTS',
  'BYPASS_RISK_RULES',
  'ACCESS_DATABASE_CREDENTIALS',
  'MODIFY_BROKER_CREDENTIALS',
];

// Default permissions for new managers
export const DEFAULT_PERMISSIONS = [
  'VIEW_USERS',
  'VIEW_TRADING_ACCOUNTS',
  'VIEW_OPEN_POSITIONS',
  'VIEW_CLOSED_TRADES',
  'VIEW_ACCOUNT_ANALYTICS',
];

@Injectable()
export class ManagerService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /**
   * Create a new Manager account with admin-defined password
   * Admin can set the initial password and optionally require password change on first login
   */
  async createManager(
    createManagerDto: CreateManagerDto,
    adminId: string,
  ): Promise<{ manager: any }> {
    // Verify admin exists and is SUPER_ADMIN or ADMIN
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
    });

    if (!admin || (admin.role !== 'SUPER_ADMIN' && admin.role !== 'ADMIN')) {
      throw new ForbiddenException(
        'Only Super Admin or Admin can create Manager accounts',
      );
    }

    // Validate passwords match
    if (createManagerDto.password !== createManagerDto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    // Check if email already exists (in User table)
    const existingEmail = await this.prisma.user.findUnique({
      where: { email: createManagerDto.email },
    });

    if (existingEmail) {
      throw new ConflictException('Email already exists');
    }

    // Check if managerId already exists
    const existingManagerId = await this.prisma.manager.findUnique({
      where: { managerId: createManagerDto.managerId },
    });

    if (existingManagerId) {
      throw new ConflictException('Manager ID already exists');
    }

    // Hash the admin-defined password using bcrypt
    const passwordHash = await bcrypt.hash(createManagerDto.password, 10);

    // Create User record first with MANAGER role
    const user = await this.prisma.user.create({
      data: {
        email: createManagerDto.email,
        passwordHash, // Store hashed password
        firstName: createManagerDto.firstName,
        lastName: createManagerDto.lastName,
        phone: createManagerDto.phone || null,
        country: null,
        role: 'MANAGER',
        isEmailVerified: true,
        isActive: true,
      },
    });

    // Create manager profile linked to the user
    const manager = await this.prisma.manager.create({
      data: {
        id: uuid(),
        userId: user.id,
        managerId: createManagerDto.managerId,
        status: ManagerStatus.ACTIVE,
        // requirePasswordChange defaults to true (from DTO), or use provided value
        requiresPasswordChange: createManagerDto.requirePasswordChange ?? true,
        createdByAdminId: adminId,
      },
    });

    // Assign permissions
    const permissionsToAssign = createManagerDto.permissions
      ? createManagerDto.permissions.filter(
          (p) => !SENSITIVE_PERMISSIONS.includes(p),
        )
      : DEFAULT_PERMISSIONS;

    if (permissionsToAssign.length > 0) {
      await Promise.all(
        permissionsToAssign.map((permission) =>
          this.prisma.managerPermission.create({
            data: {
              id: uuid(),
              managerId: manager.id,
              permission,
              granted: true,
              grantedBy: adminId,
            },
          }),
        ),
      );
    }

    // Log action (do NOT log the password)
    await this.logManagerAudit(adminId, manager.id, 'MANAGER_CREATED', {
      email: user.email,
      managerId: manager.managerId,
      requirePasswordChange: manager.requiresPasswordChange,
    });

    // Return manager (do NOT return password)
    return {
      manager: {
        id: manager.id,
        userId: manager.userId,
        managerId: manager.managerId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        status: manager.status,
        requirePasswordChange: manager.requiresPasswordChange,
        createdAt: manager.createdAt,
        updatedAt: manager.updatedAt,
      },
    };
  }

  /**
   * Get all managers (Super Admin only)
   * Fixed: Properly handle Prisma _count aggregation with select instead of include
   */
  async getManagers(
    page: number = 1,
    limit: number = 20,
    search?: string,
    status?: ManagerStatus,
  ) {
    const skip = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.OR = [
        { user: { firstName: { contains: search } } },
        { user: { lastName: { contains: search } } },
        { user: { email: { contains: search } } },
        { managerId: { contains: search } },
      ];
    }
    if (status) {
      where.status = status;
    }

    const [managers, total] = await Promise.all([
      this.prisma.manager.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          managerId: true,
          userId: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: {
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          _count: {
            select: { assignedUsers: true, permissions: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.manager.count({ where }),
    ]);

    // Handle managers safely: skip orphaned managers (null user) or return them with safe defaults
    const result = managers
      .filter((m) => m.user !== null) // Filter out orphaned managers
      .map((m) => ({
        id: m.id,
        managerId: m.managerId,
        userId: m.userId,
        email: m.user!.email,
        firstName: m.user!.firstName,
        lastName: m.user!.lastName,
        phone: m.user!.phone,
        status: m.status,
        lastLoginAt: m.lastLoginAt,
        createdAt: m.createdAt,
        updatedAt: m.updatedAt,
        _count: m._count,
      }));

    return {
      data: result,
      pagination: {
        page,
        limit,
        total: result.length, // Return actual count of valid managers
        pages: Math.ceil(result.length / limit),
      },
    };
  }

  /**
   * Get manager by ID
   */
  async getManager(managerId: string) {
    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        permissions: {
          select: {
            id: true,
            permission: true,
            granted: true,
            grantedAt: true,
          },
        },
        assignedUsers: {
          select: {
            id: true,
            userId: true,
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    if (!manager.user) {
      throw new BadRequestException(
        `Manager ${manager.managerId} is orphaned (no linked User account). Cannot retrieve details.`,
      );
    }

    return {
      id: manager.id,
      managerId: manager.managerId,
      userId: manager.userId,
      email: manager.user.email,
      firstName: manager.user.firstName,
      lastName: manager.user.lastName,
      phone: manager.user.phone,
      status: manager.status,
      lastLoginAt: manager.lastLoginAt,
      createdAt: manager.createdAt,
      updatedAt: manager.updatedAt,
      permissions: manager.permissions,
      assignedUsers: manager.assignedUsers,
    };
  }

  /**
   * Update manager details (Super Admin only)
   */
  async updateManager(
    managerId: string,
    updateDto: UpdateManagerDto,
    adminId: string,
  ) {
    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
      include: { user: true },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    if (!manager.userId || !manager.user) {
      throw new BadRequestException(
        `Manager ${manager.managerId} is orphaned (no linked User account). Cannot update.`,
      );
    }

    // Check if new email is unique
    if (updateDto.email && updateDto.email !== manager.user.email) {
      const existingEmail = await this.prisma.user.findUnique({
        where: { email: updateDto.email },
      });
      if (existingEmail) {
        throw new ConflictException('Email already exists');
      }
    }

    // Update user record with manager info
    await this.prisma.user.update({
      where: { id: manager.userId },
      data: {
        firstName: updateDto.firstName,
        lastName: updateDto.lastName,
        email: updateDto.email,
        phone: updateDto.phone,
      },
    });

    // Update manager status if provided
    const updated = await this.prisma.manager.update({
      where: { id: managerId },
      data: {
        status: updateDto.status,
      },
    });

    // Log action
    await this.logManagerAudit(adminId, managerId, 'MANAGER_UPDATED', {
      changes: updateDto,
    });

    return this.getManager(managerId);
  }

  /**
   * Activate/Deactivate manager (Super Admin only)
   */
  async updateManagerStatus(
    managerId: string,
    status: ManagerStatus,
    adminId: string,
  ) {
    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    if (!manager.userId) {
      throw new BadRequestException(
        `Manager ${manager.managerId} is orphaned (no linked User account). Cannot update status.`,
      );
    }

    // Update manager status
    await this.prisma.manager.update({
      where: { id: managerId },
      data: { status },
    });

    // Also update user active status
    if (status === ManagerStatus.ACTIVE) {
      await this.prisma.user.update({
        where: { id: manager.userId },
        data: { isActive: true },
      });
    } else {
      await this.prisma.user.update({
        where: { id: manager.userId },
        data: { isActive: false },
      });
    }

    // Log action
    await this.logManagerAudit(adminId, managerId, 'MANAGER_STATUS_CHANGED', {
      newStatus: status,
    });

    return this.getManager(managerId);
  }

  /**
   * Reset manager password (Super Admin only)
   */
  async resetManagerPassword(
    managerId: string,
    adminId: string,
  ): Promise<{ tempPassword: string }> {
    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    if (!manager.userId) {
      throw new BadRequestException(
        `Manager ${manager.managerId} is orphaned (no linked User account). Cannot reset password.`,
      );
    }

    const tempPassword = this.generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    // Update user password
    await this.prisma.user.update({
      where: { id: manager.userId },
      data: { passwordHash },
    });

    // Update manager flag
    await this.prisma.manager.update({
      where: { id: managerId },
      data: { requiresPasswordChange: true },
    });

    // Log action
    await this.logManagerAudit(adminId, managerId, 'PASSWORD_RESET', {
      resettedAt: new Date().toISOString(),
    });

    return { tempPassword };
  }

  /**
   * Manager changes password on first login
   */
  async firstLoginPasswordChange(
    managerId: string,
    changeDto: FirstLoginPasswordDto,
  ): Promise<{ success: boolean }> {
    if (changeDto.newPassword !== changeDto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
      include: { user: true },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    // Verify temp password
    const isValidTemp = await bcrypt.compare(
      changeDto.tempPassword,
      manager.user.passwordHash,
    );

    if (!isValidTemp) {
      throw new UnauthorizedException('Invalid temporary password');
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(changeDto.newPassword, 10);

    // Update user password
    await this.prisma.user.update({
      where: { id: manager.userId },
      data: { passwordHash: newPasswordHash },
    });

    // Update manager flag
    await this.prisma.manager.update({
      where: { id: managerId },
      data: { requiresPasswordChange: false },
    });

    // Log action
    await this.recordLoginHistory(managerId, true, undefined);

    return { success: true };
  }

  /**
   * Manager changes own password
   */
  async changeManagerPassword(
    managerId: string,
    changeDto: ChangePasswordDto,
  ): Promise<{ success: boolean }> {
    if (changeDto.newPassword !== changeDto.confirmPassword) {
      throw new BadRequestException('New passwords do not match');
    }

    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
      include: { user: true },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(
      changeDto.currentPassword,
      manager.user.passwordHash,
    );

    if (!isValidPassword) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(changeDto.newPassword, 10);

    // Update user password
    await this.prisma.user.update({
      where: { id: manager.userId },
      data: { passwordHash: newPasswordHash },
    });

    // Log action
    await this.logManagerAudit(managerId, managerId, 'PASSWORD_CHANGED', {
      timestamp: new Date().toISOString(),
    });

    return { success: true };
  }

  /**
   * Assign users to a manager (Super Admin only)
   */
  async assignUsersToManager(
    managerId: string,
    assignDto: AssignUsersDto,
    adminId: string,
  ) {
    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    // Create assignments
    const assignments = await Promise.all(
      assignDto.userIds.map((userId) =>
        this.prisma.userManagerAssignment.upsert({
          where: {
            managerId_userId: { managerId, userId },
          },
          update: {
            assignedAt: new Date(),
            assignedBy: adminId,
            notes: assignDto.notes || null,
          },
          create: {
            id: uuid(),
            managerId,
            userId,
            assignedBy: adminId,
            notes: assignDto.notes || null,
          },
        }),
      ),
    );

    // Log action
    await this.logManagerAudit(adminId, managerId, 'USERS_ASSIGNED', {
      userCount: assignDto.userIds.length,
      userIds: assignDto.userIds,
    });

    return { assignedCount: assignments.length };
  }

  /**
   * Remove user from manager (Super Admin only)
   */
  async removeUserFromManager(
    managerId: string,
    userId: string,
    adminId: string,
  ) {
    const assignment = await this.prisma.userManagerAssignment.findUnique({
      where: {
        managerId_userId: { managerId, userId },
      },
    });

    if (!assignment) {
      throw new NotFoundException('User assignment not found');
    }

    await this.prisma.userManagerAssignment.delete({
      where: {
        id: assignment.id,
      },
    });

    // Log action
    await this.logManagerAudit(adminId, managerId, 'USER_REMOVED', {
      userId,
    });

    return { success: true };
  }

  /**
   * Get users assigned to a manager
   */
  async getAssignedUsers(
    managerId: string,
    page: number = 1,
    limit: number = 20,
    search?: string,
  ) {
    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.user = {
        OR: [
          { email: { contains: search } },
          { firstName: { contains: search } },
          { lastName: { contains: search } },
        ],
      };
    }

    const [assignments, total] = await Promise.all([
      this.prisma.userManagerAssignment.findMany({
        where: { managerId, ...where },
        select: {
          id: true,
          userId: true,
          assignedAt: true,
          notes: true,
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              isActive: true,
              createdAt: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { assignedAt: 'desc' },
      }),
      this.prisma.userManagerAssignment.count({
        where: { managerId, ...where },
      }),
    ]);

    return {
      data: assignments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update manager permissions (Super Admin only)
   */
  async updateManagerPermissions(
    managerId: string,
    updateDto: UpdatePermissionsDto,
    adminId: string,
  ) {
    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    // Verify no sensitive permissions unless granted by Super Admin
    const hasSensitive = updateDto.permissions.some((p) =>
      SENSITIVE_PERMISSIONS.includes(p),
    );

    if (hasSensitive) {
      const admin = await this.prisma.user.findUnique({
        where: { id: adminId },
      });

      if (!admin || admin.role !== 'SUPER_ADMIN') {
        throw new ForbiddenException(
          'Only Super Admin can grant sensitive permissions',
        );
      }
    }

    // Delete all existing permissions
    await this.prisma.managerPermission.deleteMany({
      where: { managerId },
    });

    // Create new permissions
    const created = await Promise.all(
      updateDto.permissions.map((permission) =>
        this.prisma.managerPermission.create({
          data: {
            id: uuid(),
            managerId,
            permission,
            granted: true,
            grantedBy: adminId,
          },
        }),
      ),
    );

    // Log action
    await this.logManagerAudit(adminId, managerId, 'PERMISSIONS_UPDATED', {
      permissionCount: created.length,
      permissions: updateDto.permissions,
    });

    return { permissionsCount: created.length };
  }

  /**
   * Get manager permissions
   */
  async getManagerPermissions(managerId: string) {
    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
      select: {
        permissions: {
          select: {
            id: true,
            permission: true,
            granted: true,
            grantedAt: true,
          },
        },
      },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    return {
      permissions: manager.permissions,
      availablePermissions: AVAILABLE_PERMISSIONS,
    };
  }

  /**
   * Check if manager has permission
   */
  async hasPermission(managerId: string, permission: string): Promise<boolean> {
    const perm = await this.prisma.managerPermission.findUnique({
      where: {
        managerId_permission: { managerId, permission },
      },
    });

    return perm?.granted === true;
  }

  /**
   * Get manager audit logs
   */
  async getManagerAuditLogs(
    managerId: string,
    page: number = 1,
    limit: number = 50,
  ) {
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      this.prisma.managerAuditLog.findMany({
        where: { managerId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.managerAuditLog.count({ where: { managerId } }),
    ]);

    return {
      data: logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get manager login history
   */
  async getManagerLoginHistory(
    managerId: string,
    page: number = 1,
    limit: number = 50,
  ) {
    const skip = (page - 1) * limit;

    const [logins, total] = await Promise.all([
      this.prisma.managerLoginHistory.findMany({
        where: { managerId },
        skip,
        take: limit,
        orderBy: { loginAt: 'desc' },
      }),
      this.prisma.managerLoginHistory.count({ where: { managerId } }),
    ]);

    return {
      data: logins,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Delete or archive manager (Super Admin only)
   */
  async deleteManager(managerId: string, adminId: string) {
    const manager = await this.prisma.manager.findUnique({
      where: { id: managerId },
      include: { user: true },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    // Remove all user assignments
    await this.prisma.userManagerAssignment.deleteMany({
      where: { managerId },
    });

    // Remove all permissions
    await this.prisma.managerPermission.deleteMany({
      where: { managerId },
    });

    // Delete manager (which will cascade delete the user via foreign key)
    await this.prisma.manager.delete({
      where: { id: managerId },
    });

    // Log action
    await this.logManagerAudit(adminId, managerId, 'MANAGER_DELETED', {
      email: manager.user?.email,
      managerId: manager.managerId,
    });

    return { success: true };
  }

  /**
   * Helper: Generate temporary password
   */
  private generateTemporaryPassword(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  /**
   * Helper: Log manager audit
   */
  private async logManagerAudit(
    actorId: string,
    managerId: string,
    action: string,
    metadata?: any,
  ) {
    await this.prisma.managerAuditLog.create({
      data: {
        id: uuid(),
        managerId,
        action,
        metadata: metadata || {},
      },
    });
  }

  /**
   * Helper: Record login history
   */
  private async recordLoginHistory(
    managerId: string,
    success: boolean,
    failureReason?: string,
  ) {
    await this.prisma.managerLoginHistory.create({
      data: {
        id: uuid(),
        managerId,
        success,
        failureReason: failureReason || null,
      },
    });
  }
  /**
   * HIGH PRIORITY: Get dashboard statistics for manager
   * Returns real data from database queries
   */
  async getDashboardStats(managerId: string): Promise<{
    totalAssignedUsers: number;
    activeUsers: number;
    tradingAccountsCount: number;
    openPositionsCount: number;
    closedTradesCount: number;
    totalPnL: number;
  }> {
    // Get all users assigned to this manager
    const assignedUsersCount = await this.prisma.userManagerAssignment.count({
      where: { managerId },
    });

    // Get assigned user IDs for further queries
    const assignedUsers = await this.prisma.userManagerAssignment.findMany({
      where: { managerId },
      select: { userId: true },
    });

    const userIds = assignedUsers.map(u => u.userId);

    // Count active users (isActive = true)
    const activeUsersCount = userIds.length > 0
      ? await this.prisma.user.count({
          where: {
            id: { in: userIds },
            isActive: true,
          },
        })
      : 0;

    // Count trading accounts for assigned users
    const tradingAccountsCount = userIds.length > 0
      ? await this.prisma.tradingAccount.count({
          where: { userId: { in: userIds } },
        })
      : 0;

    // Count open positions for assigned users
    const openPositionsCount = userIds.length > 0
      ? await this.prisma.brokerPosition.count({
          where: {
            userId: { in: userIds },
            status: 'OPEN',
          },
        })
      : 0;

    // Count closed trades for assigned users
    const closedTradesCount = userIds.length > 0
      ? await this.prisma.trade.count({
          where: {
            tradingAccount: {
              userId: { in: userIds },
            },
            status: 'CLOSED',
          },
        })
      : 0;

    // Calculate total P&L for assigned users
    let totalPnL = 0;
    if (userIds.length > 0) {
      const pnlResult = await this.prisma.trade.aggregate({
        where: {
          tradingAccount: {
            userId: { in: userIds },
          },
          status: 'CLOSED',
        },
        _sum: {
          realizedPnl: true,
        },
      });
      totalPnL = pnlResult._sum?.realizedPnl ? Number(pnlResult._sum.realizedPnl) : 0;
    }

    return {
      totalAssignedUsers: assignedUsersCount,
      activeUsers: activeUsersCount,
      tradingAccountsCount,
      openPositionsCount,
      closedTradesCount,
      totalPnL,
    };
  }
}
