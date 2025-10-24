import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { IAccessLogRepository } from '../../shared/domain/repositories/access-log.repository.interface';
import { AccessLog } from '../../shared/domain/entities/access-log.entity';

@Injectable()
export class PrismaAccessLogRepository implements IAccessLogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(accessLog: AccessLog): Promise<AccessLog> {
    const logData = {
      userId: accessLog.userId,
      email: accessLog.email,
      ip: accessLog.ip,
      userAgent: accessLog.userAgent,
      timestamp: accessLog.timestamp,
    };

    const savedLog = await this.prisma.accessLog.create({
      data: logData,
    });

    return this.toDomainEntity(savedLog);
  }

  async listByUser(userId: string): Promise<AccessLog[]> {
    const logs = await this.prisma.accessLog.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
    });

    return logs.map((log) => this.toDomainEntity(log));
  }

  async listAll(): Promise<AccessLog[]> {
    const logs = await this.prisma.accessLog.findMany({
      orderBy: { timestamp: 'desc' },
    });

    return logs.map((log) => this.toDomainEntity(log));
  }

  private toDomainEntity(prismaLog: any): AccessLog {
    return new AccessLog(
      prismaLog.id,
      prismaLog.userId,
      prismaLog.email,
      prismaLog.ip,
      prismaLog.userAgent,
      prismaLog.timestamp,
    );
  }
}
