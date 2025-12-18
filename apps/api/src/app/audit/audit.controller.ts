import { Controller, Get, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { RequirePermissions } from '@acme/auth';
import { Permission, AuditAction, AuditLogResponse } from '@acme/data';
import { RbacService } from '../rbac/rbac.service';

@Controller('audit-log')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AuditController {
  constructor(
    private auditService: AuditService,
    private rbacService: RbacService
  ) {}

  @Get()
  @RequirePermissions(Permission.AuditRead)
  async getAuditLogs(@Request() req): Promise<AuditLogResponse[]> {
    const user = req.user;

    // Check if user has AuditRead permission
    const decision = await this.rbacService.checkAccess(
      user.userId,
      user.orgId,
      Permission.AuditRead,
      'AUDIT_READ'
    );

    await this.auditService.log(
      user.userId,
      AuditAction.AUDIT_READ,
      'AuditLog',
      null,
      decision.allowed,
      decision.reason
    );

    if (!decision.allowed) {
      throw new ForbiddenException(decision.reason);
    }

    const logs = await this.auditService.getAuditLogs();
    return logs;
  }
}
