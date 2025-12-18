import { Role, Permission, AuditAction } from '@acme/data';

export * from './rbac-decision';
export * from './decorators';

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.Owner]: [
    Permission.TaskCreate,
    Permission.TaskRead,
    Permission.TaskUpdate,
    Permission.TaskDelete,
    Permission.AuditRead,
  ],
  [Role.Admin]: [
    Permission.TaskCreate,
    Permission.TaskRead,
    Permission.TaskUpdate,
    Permission.TaskDelete,
    Permission.AuditRead,
  ],
  [Role.Viewer]: [Permission.TaskRead],
};

export function getRolePermissions(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

export function hasPermission(role: Role, permission: Permission): boolean {
  const permissions = getRolePermissions(role);
  return permissions.includes(permission);
}

export function getHighestRole(roles: Role[]): Role | null {
  const roleHierarchy = [Role.Owner, Role.Admin, Role.Viewer];
  for (const role of roleHierarchy) {
    if (roles.includes(role)) {
      return role;
    }
  }
  return null;
}
