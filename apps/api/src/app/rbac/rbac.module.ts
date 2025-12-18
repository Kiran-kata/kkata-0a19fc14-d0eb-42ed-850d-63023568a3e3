import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleAssignment } from '../entities/role-assignment.entity';
import { Organization } from '../entities/organization.entity';
import { RbacService } from './rbac.service';

@Module({
  imports: [TypeOrmModule.forFeature([RoleAssignment, Organization])],
  providers: [RbacService],
  exports: [RbacService],
})
export class RbacModule {}
