import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
import { RoleAssignment } from '../entities/role-assignment.entity';
import { Role } from '@acme/data';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeederService implements OnModuleInit {
  constructor(
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(RoleAssignment)
    private roleAssignmentRepository: Repository<RoleAssignment>
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  async seed() {
    // Check if already seeded
    const existingOrgs = await this.organizationRepository.count();
    if (existingOrgs > 0) {
      console.log('Database already seeded, skipping...');
      return;
    }

    console.log('Seeding database...');

    // Create organizations
    const parentOrg = this.organizationRepository.create({
      name: 'Parent Organization',
      parentOrgId: null,
    });
    await this.organizationRepository.save(parentOrg);

    const childOrg = this.organizationRepository.create({
      name: 'Child Organization',
      parentOrgId: parentOrg.id,
    });
    await this.organizationRepository.save(childOrg);

    // Create users with hashed passwords
    const passwordHash = await bcrypt.hash('password123', 10);

    const ownerUser = this.userRepository.create({
      email: 'owner@example.com',
      passwordHash,
      orgId: parentOrg.id,
    });
    await this.userRepository.save(ownerUser);

    const adminUser = this.userRepository.create({
      email: 'admin@example.com',
      passwordHash,
      orgId: childOrg.id,
    });
    await this.userRepository.save(adminUser);

    const viewerUser = this.userRepository.create({
      email: 'viewer@example.com',
      passwordHash,
      orgId: childOrg.id,
    });
    await this.userRepository.save(viewerUser);

    // Create role assignments
    const ownerRole = this.roleAssignmentRepository.create({
      userId: ownerUser.id,
      orgId: parentOrg.id,
      role: Role.Owner,
    });
    await this.roleAssignmentRepository.save(ownerRole);

    const adminRole = this.roleAssignmentRepository.create({
      userId: adminUser.id,
      orgId: childOrg.id,
      role: Role.Admin,
    });
    await this.roleAssignmentRepository.save(adminRole);

    const viewerRole = this.roleAssignmentRepository.create({
      userId: viewerUser.id,
      orgId: childOrg.id,
      role: Role.Viewer,
    });
    await this.roleAssignmentRepository.save(viewerRole);

    console.log('Database seeded successfully!');
    console.log('\nTest Users:');
    console.log('Owner: owner@example.com / password123');
    console.log('Admin: admin@example.com / password123');
    console.log('Viewer: viewer@example.com / password123');
  }
}
