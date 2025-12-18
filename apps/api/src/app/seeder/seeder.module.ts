import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization, User, RoleAssignment } from '../entities';
import { SeederService } from './seeder.service';

@Module({
  imports: [TypeOrmModule.forFeature([Organization, User, RoleAssignment])],
  providers: [SeederService],
  exports: [SeederService],
})
export class SeederModule {}
