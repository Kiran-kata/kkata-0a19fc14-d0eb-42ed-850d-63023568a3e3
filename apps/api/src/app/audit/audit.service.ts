import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';
import { AuditAction } from '@acme/data';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>
  ) {}

  async log(
    userId: number,
    action: AuditAction,
    resourceType: string,
    resourceId: number | null,
    allowed: boolean,
    reason: string
  ): Promise<void> {
    const auditLog = this.auditLogRepository.create({
      userId,
      action,
      resourceType,
      resourceId,
      allowed,
      reason,
    });

    await this.auditLogRepository.save(auditLog);
  }

  async getAuditLogs(limit = 100): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }
}
