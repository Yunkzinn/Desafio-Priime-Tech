import { Injectable } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { IAccessLogRepository } from '../shared/domain/repositories/access-log.repository.interface';
import { AccessLog } from '../shared/domain/entities/access-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @Inject('IAccessLogRepository')
    private readonly accessLogRepository: IAccessLogRepository,
  ) {}

  async findAll(): Promise<AccessLog[]> {
    return this.accessLogRepository.listAll();
  }

  async findByUser(userId: string): Promise<AccessLog[]> {
    return this.accessLogRepository.listByUser(userId);
  }
}
