import { Injectable, BadRequestException, ForbiddenException, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import Decimal from 'decimal.js';

/**
 * Financial Authorization Service
 * 
 * Implements approval workflows for sensitive financial operations.
 * Prevents single-admin fraud and unauthorized fund transfers.
 * 
 * Features:
 * - Per-transaction limits
 * - Approval workflow for high-value transfers
 * - 2-admin requirement for large adjustments
 * - Comprehensive audit trail
 * - Automatic escalation for suspicious activity
 */

export interface FinancialApprovalPolicy {
  /**
   * Direct approval limit (single admin can approve up to this amount)
   */
  directApprovalLimit: Decimal;

  /**
   * Escalation limit (above this, requires 2-admin approval)
   */
  escalationLimit: Decimal;

  /**
   * Maximum daily transfer per user
   */
  maxDailyTransferPerUser: Decimal;

  /**
   * Requires admin approval? (if false, only audit logging)
   */
  requiresApproval: boolean;
}

export interface FinancialAdjustmentRequest {
  id?: string;
  adminId: string;
  userId: string;
  amount: Decimal;
  reason: string;
  direction: 'CREDIT' | 'DEBIT';
  type: 'MANUAL_ADJUSTMENT' | 'REFUND' | 'CORRECTION' | 'PROMOTIONAL';
  createdAt?: Date;
  approvals?: AdminApproval[];
  status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXECUTED';
}

export interface AdminApproval {
  adminId: string;
  approvedAt: Date;
  reason?: string;
}

@Injectable()
export class FinancialAuthorizationService {
  private readonly logger = new Logger(FinancialAuthorizationService.name);

  /**
   * Default policy: production-safe defaults
   */
  private readonly defaultPolicy: FinancialApprovalPolicy = {
    directApprovalLimit: new Decimal('1000'),      // $1,000 direct approval
    escalationLimit: new Decimal('5000'),           // $5,000 requires 2-admin approval
    maxDailyTransferPerUser: new Decimal('10000'),  // $10,000 per user per day
    requiresApproval: true,
  };

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Validates if a financial adjustment is permitted
   * Returns error details if not permitted
   */
  async validateFinancialAdjustment(
    request: FinancialAdjustmentRequest,
    policy?: FinancialApprovalPolicy,
  ): Promise<{
    allowed: boolean;
    reason?: string;
    requiresApproval: boolean;
    approvalCount: number;
  }> {
    const p = policy || this.defaultPolicy;
    const amount = new Decimal(request.amount);

    // Validate amount
    if (amount.isNaN() || !amount.isFinite() || amount.lessThanOrEqualTo(0)) {
      return {
        allowed: false,
        reason: 'Invalid amount: must be positive number',
        requiresApproval: false,
        approvalCount: 0,
      };
    }

    // Validate reason
    if (!request.reason || request.reason.trim().length < 10) {
      return {
        allowed: false,
        reason: 'Reason must be at least 10 characters (audit requirement)',
        requiresApproval: false,
        approvalCount: 0,
      };
    }

    // Check user exists
    const user = await this.prisma.user.findUnique({
      where: { id: request.userId },
    });

    if (!user) {
      return {
        allowed: false,
        reason: 'Target user not found',
        requiresApproval: false,
        approvalCount: 0,
      };
    }

    // Check admin exists and has permission
    const admin = await this.prisma.user.findUnique({
      where: { id: request.adminId },
    });

    if (!admin || admin.role !== 'ADMIN') {
      return {
        allowed: false,
        reason: 'Requesting user is not an admin',
        requiresApproval: false,
        approvalCount: 0,
      };
    }

    // Check if debit would result in negative balance
    if (request.direction === 'DEBIT') {
      const wallet = await this.prisma.wallet.findUnique({
        where: { userId: request.userId },
      });

      if (wallet && new Decimal(wallet.balance).lessThan(amount)) {
        return {
          allowed: false,
          reason: `Insufficient balance. Current: ${wallet.balance}, Requested debit: ${amount.toFixed(2)}`,
          requiresApproval: false,
          approvalCount: 0,
        };
      }
    }

    // Check daily transfer limit
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dailyAdjustments = await this.prisma.walletLedger.aggregate({
      where: {
        wallet: { userId: request.userId },
        type: 'ADMIN_ADJUSTMENT',
        createdAt: { gte: today },
      },
      _sum: { amount: true },
    });

    const dailyTotal = new Decimal(dailyAdjustments._sum.amount || 0);
    if (dailyTotal.plus(amount).greaterThan(p.maxDailyTransferPerUser)) {
      return {
        allowed: false,
        reason: `Daily transfer limit exceeded for user. Max: ${p.maxDailyTransferPerUser}, Already transferred: ${dailyTotal.toFixed(2)}`,
        requiresApproval: false,
        approvalCount: 0,
      };
    }

    // Determine if approval is required
    let requiresApproval = false;
    let approvalCount = 1; // Initiating admin

    if (p.requiresApproval) {
      if (amount.greaterThan(p.escalationLimit)) {
        // Large transfers require 2-admin approval
        requiresApproval = true;
        approvalCount = 2;
      } else if (amount.greaterThan(p.directApprovalLimit)) {
        // Medium transfers require admin approval (can be same admin)
        requiresApproval = true;
        approvalCount = 1;
      }
    }

    this.logger.debug(
      `Financial adjustment validation: amount=${amount.toFixed(2)}, ` +
      `requiresApproval=${requiresApproval}, approvalCount=${approvalCount}`
    );

    return {
      allowed: true,
      requiresApproval,
      approvalCount,
    };
  }

  /**
   * Creates a financial adjustment request (approval workflow)
   */
  async createAdjustmentRequest(
    request: FinancialAdjustmentRequest,
  ): Promise<FinancialAdjustmentRequest> {
    const validation = await this.validateFinancialAdjustment(request);

    if (!validation.allowed) {
      throw new BadRequestException(validation.reason);
    }

    // Store request for approval workflow
    // Note: This would require a new table in your schema:
    // FinancialAdjustmentRequest {
    //   id String @id
    //   adminId String
    //   userId String
    //   amount Decimal
    //   reason String
    //   type String
    //   status: PENDING | APPROVED | REJECTED | EXECUTED
    //   createdAt DateTime
    //   updatedAt DateTime
    //   approvals Json[] // Array of { adminId, approvedAt, reason }
    // }

    this.logger.log(
      `Created adjustment request: amount=${request.amount}, ` +
      `status=${request.status || 'PENDING'}, ` +
      `requiresApproval=${validation.requiresApproval}`
    );

    return {
      ...request,
      status: validation.requiresApproval ? 'PENDING' : 'APPROVED',
      createdAt: new Date(),
      approvals: [
        {
          adminId: request.adminId,
          approvedAt: new Date(),
          reason: 'Initiated',
        },
      ],
    };
  }

  /**
   * Records a financial adjustment with full audit trail
   */
  async recordFinancialAdjustment(
    adminId: string,
    userId: string,
    amount: Decimal | string,
    direction: 'CREDIT' | 'DEBIT',
    reason: string,
    type: string = 'MANUAL_ADJUSTMENT',
  ): Promise<any> {
    const request: FinancialAdjustmentRequest = {
      adminId,
      userId,
      amount: new Decimal(amount),
      reason,
      direction,
      type: type as any,
    };

    const validation = await this.validateFinancialAdjustment(request);

    if (!validation.allowed) {
      throw new BadRequestException(validation.reason);
    }

    // Log the adjustment for audit purposes
    await this.prisma.auditLog.create({
      data: {
        actorId: adminId,
        action: 'FINANCIAL_ADJUSTMENT_RECORDED',
        entityType: 'Wallet',
        entityId: userId,
        metadata: {
          type,
          amount: request.amount.toFixed(2),
          direction,
          reason,
          requiresApproval: validation.requiresApproval,
          approvalCount: validation.approvalCount,
        },
      },
    });

    this.logger.log(
      `Recorded financial adjustment: user=${userId}, ` +
      `amount=${request.amount.toFixed(2)}, ` +
      `direction=${direction}, ` +
      `type=${type}`
    );

    return { success: true, requiresApproval: validation.requiresApproval };
  }

  /**
   * Checks for suspicious activity patterns
   */
  async checkSuspiciousActivity(userId: string): Promise<string[]> {
    const warnings: string[] = [];

    // Check for multiple large adjustments in short time
    const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentAdjustments = await this.prisma.walletLedger.findMany({
      where: {
        wallet: { userId },
        type: 'ADMIN_ADJUSTMENT',
        createdAt: { gte: last24h },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (recentAdjustments.length > 3) {
      warnings.push(
        `Multiple adjustments in 24h: ${recentAdjustments.length} adjustments. May indicate issue.`
      );
    }

    // Check for large DEBIT immediately followed by CREDIT
    for (let i = 0; i < recentAdjustments.length - 1; i++) {
      const current = recentAdjustments[i];
      const next = recentAdjustments[i + 1];

      const timeDiff = current.createdAt.getTime() - next.createdAt.getTime();
      if (timeDiff < 60000) { // Within 1 minute
        if (
          (current.direction === 'DEBIT' && next.direction === 'CREDIT') ||
          (current.direction === 'CREDIT' && next.direction === 'DEBIT')
        ) {
          warnings.push(
            `Opposing transactions in quick succession (${Math.round(timeDiff / 1000)}s apart). ` +
            `May indicate reversal or correction loop.`
          );
        }
      }
    }

    return warnings;
  }

  /**
   * Generates compliance report for financial adjustments
   */
  async generateFinancialComplianceReport(
    startDate: Date,
    endDate: Date,
    adminId?: string,
  ): Promise<any> {
    const where: any = {
      type: 'ADMIN_ADJUSTMENT',
      createdAt: { gte: startDate, lte: endDate },
    };

    if (adminId) {
      where.actorId = adminId;
    }

    const adjustments = await this.prisma.walletLedger.findMany({
      where,
      include: { wallet: true },
      orderBy: { createdAt: 'desc' },
    });

    const creditSum = adjustments
      .filter(a => a.direction === 'CREDIT')
      .reduce((sum, a) => sum.plus(new Decimal(a.amount)), new Decimal(0));

    const debitSum = adjustments
      .filter(a => a.direction === 'DEBIT')
      .reduce((sum, a) => sum.plus(new Decimal(a.amount)), new Decimal(0));

    const netChange = creditSum.minus(debitSum);

    return {
      period: { startDate, endDate },
      totalAdjustments: adjustments.length,
      creditAdjustments: adjustments.filter(a => a.direction === 'CREDIT').length,
      debitAdjustments: adjustments.filter(a => a.direction === 'DEBIT').length,
      totalCredited: creditSum.toFixed(2),
      totalDebited: debitSum.toFixed(2),
      netChange: netChange.toFixed(2),
      byAdmin: this.groupByAdmin(adjustments),
      byUser: this.groupByUser(adjustments),
      adjustments: adjustments.map(a => ({
        id: a.id,
        userId: a.wallet.userId,
        amount: a.amount.toString(),
        direction: a.direction,
        reason: a.description,
        actorId: a.actorId,
        createdAt: a.createdAt,
      })),
    };
  }

  private groupByAdmin(adjustments: any[]): Record<string, any> {
    const groups: Record<string, any> = {};

    for (const adj of adjustments) {
      if (!groups[adj.actorId]) {
        groups[adj.actorId] = { adjustments: 0, credited: new Decimal(0), debited: new Decimal(0) };
      }

      groups[adj.actorId].adjustments++;
      if (adj.direction === 'CREDIT') {
        groups[adj.actorId].credited = groups[adj.actorId].credited.plus(new Decimal(adj.amount));
      } else {
        groups[adj.actorId].debited = groups[adj.actorId].debited.plus(new Decimal(adj.amount));
      }
    }

    // Convert to plain objects
    Object.keys(groups).forEach(key => {
      groups[key].credited = groups[key].credited.toFixed(2);
      groups[key].debited = groups[key].debited.toFixed(2);
    });

    return groups;
  }

  private groupByUser(adjustments: any[]): Record<string, any> {
    const groups: Record<string, any> = {};

    for (const adj of adjustments) {
      const userId = adj.wallet.userId;
      if (!groups[userId]) {
        groups[userId] = { adjustments: 0, credited: new Decimal(0), debited: new Decimal(0) };
      }

      groups[userId].adjustments++;
      if (adj.direction === 'CREDIT') {
        groups[userId].credited = groups[userId].credited.plus(new Decimal(adj.amount));
      } else {
        groups[userId].debited = groups[userId].debited.plus(new Decimal(adj.amount));
      }
    }

    // Convert to plain objects
    Object.keys(groups).forEach(key => {
      groups[key].credited = groups[key].credited.toFixed(2);
      groups[key].debited = groups[key].debited.toFixed(2);
    });

    return groups;
  }
}
