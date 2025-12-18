import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  parentOrgId: number;

  @OneToMany(() => Organization, (org) => org.parentOrgId)
  childOrganizations: Organization[];
}
