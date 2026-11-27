import {
  Controller,
  Get,
  Post,
  Patch,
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
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role, TicketStatus } from '@prisma/client';
import { SupportTicketsService } from './support-tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { EscalateTicketDto } from './dto/escalate-ticket.dto';
import { AssignTicketDto } from './dto/assign-ticket.dto';
import { AddInternalNoteDto } from './dto/add-internal-note.dto';

@Controller('support-tickets')
@UseGuards(JwtAuthGuard)
export class SupportTicketsController {
  constructor(private ticketService: SupportTicketsService) {}

  /**
   * USER creates a support ticket
   * POST /support-tickets
   */
  @Post()
  @Roles(Role.USER)
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.CREATED)
  async createTicket(
    @Body() createTicketDto: CreateTicketDto,
    @CurrentUser() user: any,
  ) {
    return this.ticketService.createTicket(user.sub, createTicketDto);
  }

  /**
   * USER views their own tickets
   * GET /support-tickets/my-tickets
   */
  @Get('my-tickets')
  @Roles(Role.USER)
  @UseGuards(RolesGuard)
  async getMyTickets(
    @CurrentUser() user: any,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('status') status?: TicketStatus,
  ) {
    return this.ticketService.getUserTickets(user.sub, page, limit, status);
  }

  /**
   * MANAGER views assigned tickets
   * GET /support-tickets/assigned
   */
  @Get('assigned')
  @Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  async getAssignedTickets(
    @CurrentUser() user: any,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('status') status?: TicketStatus,
  ) {
    return this.ticketService.getManagerTickets(
      user.sub,
      user.role,
      page,
      limit,
      status,
    );
  }

  /**
   * Get ticket details with full history
   * GET /support-tickets/:id
   */
  @Get(':id')
  async getTicketDetails(
    @Param('id') ticketId: string,
    @CurrentUser() user: any,
  ) {
    return this.ticketService.getTicketDetails(ticketId, user.sub, user.role);
  }

  /**
   * USER sends message on ticket
   * POST /support-tickets/:id/messages
   */
  @Post(':id/messages')
  @HttpCode(HttpStatus.CREATED)
  async sendMessage(
    @Param('id') ticketId: string,
    @Body() sendMessageDto: SendMessageDto,
    @CurrentUser() user: any,
  ) {
    return this.ticketService.sendMessage(
      ticketId,
      user.sub,
      sendMessageDto,
      user.role,
    );
  }

  /**
   * MANAGER updates ticket status/priority
   * PATCH /support-tickets/:id/status
   */
  @Patch(':id/status')
  @Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  async updateStatus(
    @Param('id') ticketId: string,
    @Body() updateDto: UpdateTicketDto,
    @CurrentUser() user: any,
  ) {
    return this.ticketService.updateTicketStatus(ticketId, user.sub, updateDto);
  }

  /**
   * ADMIN assigns ticket to manager
   * POST /support-tickets/:id/assign
   */
  @Post(':id/assign')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.OK)
  async assignTicket(
    @Param('id') ticketId: string,
    @Body() assignDto: AssignTicketDto,
    @CurrentUser() user: any,
  ) {
    return this.ticketService.assignTicket(ticketId, user.sub, assignDto);
  }

  /**
   * MANAGER adds internal note (staff-only)
   * POST /support-tickets/:id/internal-notes
   */
  @Post(':id/internal-notes')
  @Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.CREATED)
  async addInternalNote(
    @Param('id') ticketId: string,
    @Body() addNoteDto: AddInternalNoteDto,
    @CurrentUser() user: any,
  ) {
    return this.ticketService.addInternalNote(ticketId, user.sub, addNoteDto);
  }

  /**
   * Get internal notes (managers only)
   * GET /support-tickets/:id/internal-notes
   */
  @Get(':id/internal-notes')
  @Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  async getInternalNotes(
    @Param('id') ticketId: string,
    @CurrentUser() user: any,
  ) {
    return this.ticketService.getInternalNotes(ticketId, user.sub);
  }

  /**
   * MANAGER escalates ticket
   * POST /support-tickets/:id/escalate
   */
  @Post(':id/escalate')
  @Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.OK)
  async escalateTicket(
    @Param('id') ticketId: string,
    @Body() escalateDto: EscalateTicketDto,
    @CurrentUser() user: any,
  ) {
    return this.ticketService.escalateTicket(ticketId, user.sub, escalateDto);
  }

  /**
   * Get escalations for ticket (admin only)
   * GET /support-tickets/:id/escalations
   */
  @Get(':id/escalations')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseGuards(RolesGuard)
  async getEscalations(@Param('id') ticketId: string) {
    return this.ticketService.getEscalations(ticketId);
  }
}
