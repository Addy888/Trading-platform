import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { SupportTicketsService } from './support-tickets.service';
import { SupportTicketsController } from './support-tickets.controller';
import { ManagerService } from '../manager/manager.service';

@Module({
  imports: [JwtModule.register({})],
  controllers: [SupportTicketsController],
  providers: [SupportTicketsService, PrismaService, ManagerService],
  exports: [SupportTicketsService],
})
export class SupportTicketsModule {}
