import { AccessLog } from '../entities/access-log.entity';

export interface IAccessLogRepository {
  create(accessLog: AccessLog): Promise<AccessLog>;
  listByUser(userId: string): Promise<AccessLog[]>;
  listAll(): Promise<AccessLog[]>;
}
