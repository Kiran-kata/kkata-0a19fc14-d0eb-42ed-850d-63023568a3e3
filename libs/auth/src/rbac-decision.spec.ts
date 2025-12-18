import {
  resolveEffectiveRole,
  makeAccessDecision,
  getAccessibleOrgIds,
  OrgHierarchy,
} from './rbac-decision';
import { Role, Permission, RoleAssignmentData } from '@acme/data';

describe('RBAC Decision Logic', () => {
  let orgHierarchy: Map<number, OrgHierarchy>;

  beforeEach(() => {
    // Setup: Parent org (1) -> Child org (2)
    orgHierarchy = new Map<number, OrgHierarchy>([
      [1, { orgId: 1, parentOrgId: null, childOrgIds: [2] }],
      [2, { orgId: 2, parentOrgId: 1, childOrgIds: [] }],
    ]);
  });

  describe('resolveEffectiveRole', () => {
    it('should return role for direct org assignment', () => {
      const assignments: RoleAssignmentData[] = [{ role: Role.Admin, orgId: 1 }];

      const result = resolveEffectiveRole(assignments, 1, orgHierarchy);

      expect(result).toBe(Role.Admin);
    });

    it('should apply parent role to child org', () => {
      const assignments: RoleAssignmentData[] = [{ role: Role.Owner, orgId: 1 }];

      const result = resolveEffectiveRole(assignments, 2, orgHierarchy);

      expect(result).toBe(Role.Owner);
    });

    it('should return highest role when multiple assignments', () => {
      const assignments: RoleAssignmentData[] = [
        { role: Role.Viewer, orgId: 1 },
        { role: Role.Owner, orgId: 2 },
      ];

      const result = resolveEffectiveRole(assignments, 2, orgHierarchy);

      expect(result).toBe(Role.Owner);
    });

    it('should return null when no applicable role', () => {
      const assignments: RoleAssignmentData[] = [{ role: Role.Admin, orgId: 2 }];

      const result = resolveEffectiveRole(assignments, 1, orgHierarchy);

      expect(result).toBeNull();
    });
  });

  describe('makeAccessDecision', () => {
    it('should allow access when role has permission', () => {
      const decision = makeAccessDecision(Permission.TaskCreate, Role.Admin, 'CREATE_TASK');

      expect(decision.allowed).toBe(true);
      expect(decision.effectiveRole).toBe(Role.Admin);
    });

    it('should deny access when role lacks permission', () => {
      const decision = makeAccessDecision(Permission.TaskUpdate, Role.Viewer, 'UPDATE_TASK');

      expect(decision.allowed).toBe(false);
      expect(decision.reason).toContain('lacks');
    });

    it('should deny access when no role provided', () => {
      const decision = makeAccessDecision(Permission.TaskRead, null, 'READ_TASK');

      expect(decision.allowed).toBe(false);
      expect(decision.reason).toContain('No role');
    });
  });

  describe('getAccessibleOrgIds', () => {
    it('should return parent and child orgs for parent assignment', () => {
      const assignments: RoleAssignmentData[] = [{ role: Role.Owner, orgId: 1 }];

      const result = getAccessibleOrgIds(1, assignments, orgHierarchy);

      expect(result).toContain(1);
      expect(result).toContain(2);
    });

    it('should return only child org for child assignment', () => {
      const assignments: RoleAssignmentData[] = [{ role: Role.Viewer, orgId: 2 }];

      const result = getAccessibleOrgIds(2, assignments, orgHierarchy);

      expect(result).toContain(2);
      expect(result).not.toContain(1);
    });
  });
});
