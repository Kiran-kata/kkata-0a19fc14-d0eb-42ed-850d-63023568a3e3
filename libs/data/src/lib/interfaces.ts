import { Role, Permission, TaskCategory, TaskStatus, AuditAction } from './enums';

export interface JwtPayload {
  sub: number;
  email: string;
  orgId: number;
}

export interface AuthResponse {
  accessToken: string;
  user: {
    id: number;
    email: string;
    orgId: number;
  };
}

export interface TaskResponse {
  id: number;
  title: string;
  description: string;
  category: TaskCategory;
  status: TaskStatus;
  orgId: number;
  createdByUserId: number;
  orderIndex: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLogResponse {
  id: number;
  timestamp: Date;
  userId: number;
  action: AuditAction;
  resourceType: string;
  resourceId: number;
  allowed: boolean;
  reason: string;
}

export interface RoleAssignmentData {
  role: Role;
  orgId: number;
}

export interface AccessDecision {
  allowed: boolean;
  reason: string;
  effectiveRole?: Role;
  permissions: Permission[];
}
