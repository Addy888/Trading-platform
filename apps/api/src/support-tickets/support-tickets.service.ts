import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ManagerService } from '../manager/manager.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { EscalateTicketDto } from './dto/escalate-ticket.dto';
import { AssignTicketDto } from './dto/assign-ticket.dto';
import { AddInternalNoteDto } from './dto/add-internal-note.dto';
import { TicketStatus, TicketPriority, Role } from '@prisma/client';

@Injectable()
export class SupportTicketsService {
  constructor(
    private prisma: PrismaService,
    private managerService: ManagerService,
  ) {}

  /**
   * USER creates a support ticket
   */
  async createTicket(userId: string, createTicketDto: CreateTicketDto) {
    // Verify user exists and is not suspended
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.isActive) {
      throw new ForbiddenException('User account is suspended');
    }

    // Create ticket
    const ticket = await this.prisma.supportTicket.create({
      data: {
        userId,
        subject: createTicketDto.subject,
        description: createTicketDto.description,
        priority: createTicketDto.priority || TicketPriority.MEDIUM,
        status: TicketStatus.OPEN,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Log activity
    await this.prisma.auditLog.create({
      data: {
        action: 'TICKET_CREATED',
        entityType: 'SupportTicket',
        entityId: ticket.id,
        metadata: {
          userId,
          subject: ticket.subject,
        },
      },
    });

    return ticket;
  }

  /**
   * USER views their tickets
   */
  async getUserTickets(
    userId: string,
    page?: number,
    limit?: number,
    status?: TicketStatus,
  ) {
    const pageNum = page || 1;
    const limitNum = limit || 20;
    const skip = (pageNum - 1) * limitNum;

    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    const [tickets, total] = await Promise.all([
      this.prisma.supportTicket.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1, // Last message preview
          },
        },
      }),
      this.prisma.supportTicket.count({ where }),
    ]);

    return {
      tickets,
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    };
  }

  /**
   * MANAGER views tickets assigned to them (or all if Admin)
   */
  async getManagerTickets(
    managerId: string,
    userRole: Role,
    page?: number,
    limit?: number,
    status?: TicketStatus,
  ) {
    const pageNum = page || 1;
    const limitNum = limit || 20;
    const skip = (pageNum - 1) * limitNum;
    const where: any = {};

    if (status) {
      where.status = status;
    }

    // Admin can see all tickets; Managers only see their assigned tickets
    if (userRole !== Role.ADMIN && userRole !== Role.SUPER_ADMIN) {
      where.managerId = managerId;
    }

    const [tickets, total] = await Promise.all([
      this.prisma.supportTicket.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          manager: {
            select: {
              id: true,
              managerId: true,
            },
          },
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      }),
      this.prisma.supportTicket.count({ where }),
    ]);

    return {
      tickets,
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    };
  }

  /**
   * Get ticket details with full message history (access control enforced)
   */
  async getTicketDetails(ticketId: string, userId: string, userRole: Role) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id: ticketId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        manager: {
          select: {
            id: true,
            managerId: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: {
            attachments: true,
          },
        },
        internalNotes: {
          orderBy: { createdAt: 'desc' },
          include: {
            manager: {
              select: {
                id: true,
                managerId: true,
              },
            },
          },
        },
        statusHistory: {
          orderBy: { changedAt: 'desc' },
        },
        escalations: {
          orderBy: { escalatedAt: 'desc' },
        },
      },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    // Access control: USER can only see their own tickets; MANAGER/ADMIN can see assigned/all
    if (
      userRole === Role.USER &&
      ticket.userId !== userId
    ) {
      throw new ForbiddenException(
        'You do not have access to this ticket',
      );
    }

    if (
      userRole === Role.MANAGER &&
      ticket.managerId !== userId
    ) {
      throw new ForbiddenException(
        'You do not have access to this ticket',
      );
    }

    // Hide internal notes for users
    if (userRole === Role.USER) {
      ticket.internalNotes = [];
    }

    return ticket;
  }

  /**
   * USER sends a message on their ticket
   */
  async sendMessage(
    ticketId: string,
    userId: string,
    sendMessageDto: SendMessageDto,
    userRole: Role,
  ) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    // Access control
    if (userRole === Role.USER && ticket.userId !== userId) {
      throw new ForbiddenException('You cannot message this ticket');
    }

    if (userRole === Role.MANAGER && ticket.managerId !== userId) {
      throw new ForbiddenException('You cannot message this ticket');
    }

    // Create message
    const message = await this.prisma.supportMessage.create({
      data: {
        ticketId,
        senderId: userId,
        senderRole: userRole === Role.USER ? 'USER' : 'MANAGER',
        message: sendMessageDto.message,
      },
    });

    // Log activity
    await this.prisma.auditLog.create({
      data: {
        action: 'TICKET_MESSAGE_ADDED',
        entityType: 'SupportTicket',
        entityId: ticketId,
        actorId: userId,
        metadata: {
          messageId: message.id,
        },
      },
    });

    return message;
  }

  /**
   * MANAGER updates ticket status
   */
  async updateTicketStatus(
    ticketId: string,
    managerId: string,
    updateDto: UpdateTicketDto,
  ) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    // Only assigned manager can update status
    if (ticket.managerId !== managerId) {
      throw new ForbiddenException(
        'Only the assigned manager can update this ticket',
      );
    }

    const previousStatus = ticket.status;

    // Update ticket
    const updated = await this.prisma.supportTicket.update({
      where: { id: ticketId },
      data: {
        status: updateDto.status || ticket.status,
        priority: updateDto.priority || ticket.priority,
        resolutionNotes:
          updateDto.status === TicketStatus.RESOLVED
            ? updateDto.resolutionNotes
            : ticket.resolutionNotes,
        resolvedAt:
          updateDto.status === TicketStatus.RESOLVED
            ? new Date()
            : ticket.resolvedAt,
        resolvedBy:
          updateDto.status === TicketStatus.RESOLVED ? managerId : null,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Record status change
    if (updateDto.status && updateDto.status !== previousStatus) {
      await this.prisma.ticketStatusHistory.create({
        data: {
          ticketId,
          previousStatus,
          newStatus: updateDto.status,
          changedBy: managerId,
          changeReason: updateDto.resolutionNotes,
        },
      });
    }

    // Log activity
    await this.prisma.auditLog.create({
      data: {
        action: 'TICKET_STATUS_UPDATED',
        entityType: 'SupportTicket',
        entityId: ticketId,
        actorId: managerId,
        metadata: {
          previousStatus,
          newStatus: updateDto.status,
        },
      },
    });

    return updated;
  }

  /**
   * ADMIN assigns ticket to manager
   */
  async assignTicket(
    ticketId: string,
    adminId: string,
    assignDto: AssignTicketDto,
  ) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    // Verify manager exists and is active
    const manager = await this.prisma.manager.findUnique({
      where: { id: assignDto.managerId },
    });

    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    if (manager.status !== 'ACTIVE') {
      throw new BadRequestException('Manager is not active');
    }

    // Assign ticket
    const assigned = await this.prisma.supportTicket.update({
      where: { id: ticketId },
      data: {
        managerId: assignDto.managerId,
        assignedAt: new Date(),
        assignedBy: adminId,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
        manager: {
          select: {
            id: true,
            managerId: true,
          },
        },
      },
    });

    // Log activity
    await this.prisma.auditLog.create({
      data: {
        action: 'TICKET_ASSIGNED',
        entityType: 'SupportTicket',
        entityId: ticketId,
        actorId: adminId,
        metadata: {
          managerId: assignDto.managerId,
        },
      },
    });

    return assigned;
  }

  /**
   * MANAGER adds internal note (not visible to users)
   */
  async addInternalNote(
    ticketId: string,
    managerId: string,
    addNoteDto: AddInternalNoteDto,
  ) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    // Only assigned manager can add notes
    if (ticket.managerId !== managerId) {
      throw new ForbiddenException(
        'Only the assigned manager can add notes to this ticket',
      );
    }

    const note = await this.prisma.ticketInternalNote.create({
      data: {
        ticketId,
        managerId,
        note: addNoteDto.note,
      },
    });

    // Log activity
    await this.prisma.auditLog.create({
      data: {
        action: 'INTERNAL_NOTE_ADDED',
        entityType: 'SupportTicket',
        entityId: ticketId,
        actorId: managerId,
      },
    });

    return note;
  }

  /**
   * MANAGER escalates ticket to admin
   */
  async escalateTicket(
    ticketId: string,
    managerId: string,
    escalateDto: EscalateTicketDto,
  ) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    // Only assigned manager can escalate
    if (ticket.managerId !== managerId) {
      throw new ForbiddenException(
        'Only the assigned manager can escalate this ticket',
      );
    }

    // Create escalation record
    const escalation = await this.prisma.ticketEscalation.create({
      data: {
        ticketId,
        managerId,
        escalationReason: escalateDto.escalationReason,
        priority: escalateDto.priority,
        adminNotes: escalateDto.notes,
      },
    });

    // Update ticket status
    await this.prisma.supportTicket.update({
      where: { id: ticketId },
      data: {
        status: TicketStatus.ESCALATED,
        priority: escalateDto.priority,
        escalatedAt: new Date(),
        escalationReason: escalateDto.escalationReason,
        escalationNotes: escalateDto.notes,
      },
    });

    // Log activity
    await this.prisma.auditLog.create({
      data: {
        action: 'TICKET_ESCALATED',
        entityType: 'SupportTicket',
        entityId: ticketId,
        actorId: managerId,
        metadata: {
          escalationReason: escalateDto.escalationReason,
        },
      },
    });

    return escalation;
  }

  /**
   * Get internal notes for a ticket (managers only)
   */
  async getInternalNotes(ticketId: string, managerId: string) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    // Only assigned manager can view internal notes
    if (ticket.managerId !== managerId) {
      throw new ForbiddenException(
        'You do not have access to these notes',
      );
    }

    return await this.prisma.ticketInternalNote.findMany({
      where: { ticketId },
      orderBy: { createdAt: 'desc' },
      include: {
        manager: {
          select: {
            id: true,
            managerId: true,
          },
        },
      },
    });
  }

  /**
   * Get escalations for a ticket (admin only)
   */
  async getEscalations(ticketId: string) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    return await this.prisma.ticketEscalation.findMany({
      where: { ticketId },
      orderBy: { escalatedAt: 'desc' },
      include: {
        manager: {
          select: {
            id: true,
            managerId: true,
          },
        },
      },
    });
  }
}
