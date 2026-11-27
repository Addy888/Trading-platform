import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  DefaultValuePipe,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CheckPermission } from '../auth/decorators/check-permission.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, ManagerStatus } from '@prisma/client';
import { ManagerService } from './manager.service';
import { CreateManagerDto } from './dto/create-manager.dto';
import { UpdateManagerDto } from './dto/update-manager.dto';
import { AssignUsersDto, RemoveUserAssignmentDto } from './dto/assign-users.dto';
import { UpdatePermissionsDto } from './dto/update-permissions.dto';
import { ResetPasswordDto, ChangePasswordDto, FirstLoginPasswordDto } from './dto/reset-password.dto';

@Controller('managers')
export class ManagerController {
  constructor(private managerService: ManagerService) {}

  /**
   * CRITICAL FIX #3: Route ordering - specific routes first
   * Manager self-service endpoints (require Manager role and JWT)
   * These must come BEFORE any /:id routes to prevent route collision
   */

  @Post('self/first-login-password-change')
  @UseGuards(JwtAuthGuard)
  async firstLoginPasswordChange(
    @Body() changeDto: FirstLoginPasswordDto,
    @CurrentUser() user: any,
  ) {
    const managerId = user?.sub;
    // Verify this is a manager token
    if (user?.role !== 'MANAGER') {
      throw new UnauthorizedException('Only managers can access this endpoint');
    }
    return this.managerService.firstLoginPasswordChange(managerId, changeDto);
  }

  @Post('self/change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @Body() changeDto: ChangePasswordDto,
    @CurrentUser() user: any,
  ) {
    const managerId = user?.sub;
    // Verify this is a manager token
    if (user?.role !== 'MANAGER') {
      throw new UnauthorizedException('Only managers can access this endpoint');
    }
    return this.managerService.changeManagerPassword(managerId, changeDto);
  }

  @Get('self/profile')
  @UseGuards(JwtAuthGuard)
  async getOwnProfile(
    @CurrentUser() user: any,
  ) {
    const managerId = user?.sub;
    // Verify this is a manager token
    if (user?.role !== 'MANAGER') {
      throw new UnauthorizedException('Only managers can access this endpoint');
    }
    return this.managerService.getManager(managerId);
  }

  @Get('self/permissions')
  @UseGuards(JwtAuthGuard)
  async getOwnPermissions(
    @CurrentUser() user: any,
  ) {
    const managerId = user?.sub;
    // Verify this is a manager token
    if (user?.role !== 'MANAGER') {
      throw new UnauthorizedException('Only managers can access this endpoint');
    }
    return this.managerService.getManagerPermissions(managerId);
  }

  @Get('self/assigned-users')
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @CheckPermission('VIEW_USERS')
  async getOwnAssignedUsers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    const managerId = user?.sub;
    // Verify this is a manager token
    if (!user?.role || user.role !== 'MANAGER') {
      throw new UnauthorizedException('Only managers can access this endpoint');
    }
    return this.managerService.getAssignedUsers(managerId, page, limit, search);
  }

  @Get('self/dashboard/stats')
  @UseGuards(JwtAuthGuard)
  async getDashboardStats(@CurrentUser() user: any) {
    const managerId = user?.sub;
    // Verify this is a manager token
    if (user?.role !== 'MANAGER') {
      throw new UnauthorizedException('Only managers can access this endpoint');
    }
    return this.managerService.getDashboardStats(managerId);
  }

  /**
   * Admin endpoints - POST/GET for collections
   */

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async createManager(
    @Body() createManagerDto: CreateManagerDto,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.createManager(createManagerDto, adminId);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async getManagers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('status') status?: ManagerStatus,
  ) {
    return this.managerService.getManagers(page, limit, search, status);
  }

  /**
   * Admin endpoints - Item operations (/:id routes)
   * These come AFTER specific routes like /self/*
   */

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async getManager(@Param('id') id: string) {
    return this.managerService.getManager(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async updateManager(
    @Param('id') id: string,
    @Body() updateDto: UpdateManagerDto,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.updateManager(id, updateDto, adminId);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: ManagerStatus,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.updateManagerStatus(id, status, adminId);
  }

  @Post(':id/reset-password')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async resetPassword(
    @Param('id') id: string,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.resetManagerPassword(id, adminId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async deleteManager(
    @Param('id') id: string,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.deleteManager(id, adminId);
  }

  /**
   * Manager Permissions Management
   */

  @Get(':id/permissions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async getPermissions(@Param('id') id: string) {
    return this.managerService.getManagerPermissions(id);
  }

  @Patch(':id/permissions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async updatePermissions(
    @Param('id') id: string,
    @Body() updateDto: UpdatePermissionsDto,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.updateManagerPermissions(id, updateDto, adminId);
  }

  /**
   * User Assignment Management
   */

  @Post(':id/assign-users')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async assignUsers(
    @Param('id') id: string,
    @Body() assignDto: AssignUsersDto,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.assignUsersToManager(id, assignDto, adminId);
  }

  @Get(':id/assigned-users')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async getAssignedUsers(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    return this.managerService.getAssignedUsers(id, page, limit, search);
  }

  @Delete(':managerId/assigned-users/:userId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async removeUserAssignment(
    @Param('managerId') managerId: string,
    @Param('userId') userId: string,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.removeUserFromManager(managerId, userId, adminId);
  }

  /**
   * Audit and Activity Logs
   */

  @Get(':id/audit-logs')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async getAuditLogs(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.managerService.getManagerAuditLogs(id, page, limit);
  }

  @Get(':id/login-history')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  async getLoginHistory(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.managerService.getManagerLoginHistory(id, page, limit);
  }
}
