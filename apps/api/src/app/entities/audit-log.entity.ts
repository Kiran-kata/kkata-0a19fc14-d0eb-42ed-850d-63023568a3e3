import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AuditAction } from '@acme/data';
import { User } from './user.entity';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  timestamp: Date;

  @Column()
  userId: number;

  @Column({ type: 'varchar' })
  action: AuditAction;

  @Column()
  resourceType: string;

  @Column({ nullable: true })
  resourceId: number;

  @Column()
  allowed: boolean;

  @Column({ type: 'text' })
  reason: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;
}
