import { Module } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';
import { PrismaAccessLogRepository } from '../infrastructure/repositories/prisma-access-log.repository';
import { PrismaService } from '../infrastructure/database/prisma.service';

@Module({
  controllers: [AuditController],
  providers: [
    AuditService,
    PrismaService,
    {
      provide: 'IAccessLogRepository',
      useClass: PrismaAccessLogRepository,
    },
  ],
  exports: [AuditService],
})
export class AuditModule {}
