import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Role } from '@acme/data';
import { User } from './user.entity';
import { Organization } from './organization.entity';

@Entity('role_assignments')
export class RoleAssignment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column()
  orgId: number;

  @Column({ type: 'varchar' })
  role: Role;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'orgId' })
  organization: Organization;
}
