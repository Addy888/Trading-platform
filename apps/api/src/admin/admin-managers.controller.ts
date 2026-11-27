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
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, ManagerStatus } from '@prisma/client';
import { ManagerService } from '../manager/manager.service';
import { CreateManagerDto } from '../manager/dto/create-manager.dto';
import { UpdateManagerDto } from '../manager/dto/update-manager.dto';
import { AssignUsersDto } from '../manager/dto/assign-users.dto';
import { UpdatePermissionsDto } from '../manager/dto/update-permissions.dto';

@Controller('admin/managers')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN)
export class AdminManagersController {
  constructor(private managerService: ManagerService) {}

  /**
   * Create a new Manager
   */
  @Post()
  async createManager(
    @Body() createManagerDto: CreateManagerDto,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.createManager(createManagerDto, adminId);
  }

  /**
   * Get all managers with pagination and search
   */
  @Get()
  async getManagers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('status') status?: ManagerStatus,
  ) {
    return this.managerService.getManagers(page, limit, search, status);
  }

  /**
   * Get a specific manager
   */
  @Get(':id')
  async getManager(@Param('id') id: string) {
    return this.managerService.getManager(id);
  }

  /**
   * Update manager details
   */
  @Patch(':id')
  async updateManager(
    @Param('id') id: string,
    @Body() updateDto: UpdateManagerDto,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.updateManager(id, updateDto, adminId);
  }

  /**
   * Activate/Deactivate manager
   */
  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: ManagerStatus,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.updateManagerStatus(id, status, adminId);
  }

  /**
   * Reset manager password and get temporary password
   */
  @Post(':id/reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(
    @Param('id') id: string,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.resetManagerPassword(id, adminId);
  }

  /**
   * Delete a manager
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteManager(
    @Param('id') id: string,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.deleteManager(id, adminId);
  }

  /**
   * Assign users to a manager
   */
  @Post(':id/assign-users')
  async assignUsers(
    @Param('id') id: string,
    @Body() assignDto: AssignUsersDto,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.assignUsersToManager(id, assignDto, adminId);
  }

  /**
   * Get users assigned to a manager
   */
  @Get(':id/assigned-users')
  async getAssignedUsers(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    return this.managerService.getAssignedUsers(id, page, limit, search);
  }

  /**
   * Remove a user from a manager
   */
  @Delete(':managerId/assigned-users/:userId')
  @HttpCode(HttpStatus.OK)
  async removeUserAssignment(
    @Param('managerId') managerId: string,
    @Param('userId') userId: string,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.removeUserFromManager(managerId, userId, adminId);
  }

  /**
   * Get manager permissions
   */
  @Get(':id/permissions')
  async getPermissions(@Param('id') id: string) {
    return this.managerService.getManagerPermissions(id);
  }

  /**
   * Update manager permissions
   */
  @Patch(':id/permissions')
  async updatePermissions(
    @Param('id') id: string,
    @Body() updateDto: UpdatePermissionsDto,
    @CurrentUser('sub') adminId: string,
  ) {
    return this.managerService.updateManagerPermissions(id, updateDto, adminId);
  }

  /**
   * Get manager audit logs
   */
  @Get(':id/audit-logs')
  async getAuditLogs(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.managerService.getManagerAuditLogs(id, page, limit);
  }

  /**
   * Get manager login history
   */
  @Get(':id/login-history')
  async getLoginHistory(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.managerService.getManagerLoginHistory(id, page, limit);
  }
}
