import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleAssignment } from '../entities/role-assignment.entity';
import { Organization } from '../entities/organization.entity';
import {
  resolveEffectiveRole,
  makeAccessDecision,
  getAccessibleOrgIds,
  OrgHierarchy,
} from '@acme/auth';
import { Role, Permission, AccessDecision, RoleAssignmentData } from '@acme/data';

@Injectable()
export class RbacService {
  private orgHierarchyCache: Map<number, OrgHierarchy> | null = null;

  constructor(
    @InjectRepository(RoleAssignment)
    private roleAssignmentRepository: Repository<RoleAssignment>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>
  ) {}

  async getUserRoleAssignments(userId: number): Promise<RoleAssignmentData[]> {
    const assignments = await this.roleAssignmentRepository.find({
      where: { userId },
    });

    return assignments.map((a) => ({
      role: a.role,
      orgId: a.orgId,
    }));
  }

  async getOrgHierarchy(): Promise<Map<number, OrgHierarchy>> {
    if (this.orgHierarchyCache) {
      return this.orgHierarchyCache;
    }

    const orgs = await this.organizationRepository.find();
    const hierarchy = new Map<number, OrgHierarchy>();

    // First pass: create all entries
    for (const org of orgs) {
      hierarchy.set(org.id, {
        orgId: org.id,
        parentOrgId: org.parentOrgId,
        childOrgIds: [],
      });
    }

    // Second pass: populate childOrgIds
    for (const org of orgs) {
      if (org.parentOrgId) {
        const parent = hierarchy.get(org.parentOrgId);
        if (parent) {
          parent.childOrgIds.push(org.id);
        }
      }
    }

    this.orgHierarchyCache = hierarchy;
    return hierarchy;
  }

  async checkAccess(
    userId: number,
    targetOrgId: number,
    requiredPermission: Permission,
    action: string
  ): Promise<AccessDecision> {
    const roleAssignments = await this.getUserRoleAssignments(userId);
    const orgHierarchy = await this.getOrgHierarchy();

    const effectiveRole = resolveEffectiveRole(roleAssignments, targetOrgId, orgHierarchy);

    return makeAccessDecision(requiredPermission, effectiveRole, action);
  }

  async getAccessibleOrgIds(userId: number): Promise<number[]> {
    const roleAssignments = await this.getUserRoleAssignments(userId);
    const orgHierarchy = await this.getOrgHierarchy();

    // Use user's org as base, but we'll compute from all assignments
    if (roleAssignments.length === 0) {
      return [];
    }

    return getAccessibleOrgIds(roleAssignments[0].orgId, roleAssignments, orgHierarchy);
  }

  clearCache() {
    this.orgHierarchyCache = null;
  }
}
