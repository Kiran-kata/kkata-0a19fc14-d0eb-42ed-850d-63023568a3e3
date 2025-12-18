import { Role, Permission, AccessDecision, RoleAssignmentData } from '@acme/data';
import { getHighestRole, getRolePermissions } from './index';

export interface OrgHierarchy {
  orgId: number;
  parentOrgId: number | null;
  childOrgIds: number[];
}

export function resolveEffectiveRole(
  roleAssignments: RoleAssignmentData[],
  targetOrgId: number,
  orgHierarchy: Map<number, OrgHierarchy>
): Role | null {
  const applicableRoles: Role[] = [];

  for (const assignment of roleAssignments) {
    const assignmentOrg = orgHierarchy.get(assignment.orgId);
    if (!assignmentOrg) continue;

    // Direct match
    if (assignment.orgId === targetOrgId) {
      applicableRoles.push(assignment.role);
      continue;
    }

    // Parent org assignment applies to child org
    if (assignmentOrg.childOrgIds.includes(targetOrgId)) {
      applicableRoles.push(assignment.role);
    }
  }

  return getHighestRole(applicableRoles);
}

export function makeAccessDecision(
  requiredPermission: Permission,
  effectiveRole: Role | null,
  action: string
): AccessDecision {
  if (!effectiveRole) {
    return {
      allowed: false,
      reason: 'No role assignment for target organization',
      permissions: [],
    };
  }

  const permissions = getRolePermissions(effectiveRole);
  const allowed = permissions.includes(requiredPermission);

  return {
    allowed,
    reason: allowed
      ? `${effectiveRole} has ${requiredPermission} permission`
      : `${effectiveRole} lacks ${requiredPermission} permission`,
    effectiveRole,
    permissions,
  };
}

export function getAccessibleOrgIds(
  userOrgId: number,
  roleAssignments: RoleAssignmentData[],
  orgHierarchy: Map<number, OrgHierarchy>
): number[] {
  const orgIds = new Set<number>();

  for (const assignment of roleAssignments) {
    const org = orgHierarchy.get(assignment.orgId);
    if (!org) continue;

    // Add the assignment org
    orgIds.add(assignment.orgId);

    // If it's a parent org, add all child orgs
    for (const childId of org.childOrgIds) {
      orgIds.add(childId);
    }
  }

  return Array.from(orgIds);
}
