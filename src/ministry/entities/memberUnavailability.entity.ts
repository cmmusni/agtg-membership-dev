import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
} from 'typeorm';
import { Members } from '../../members/entities/member.entity';

@Entity()
@Unique('UQ_member_unavailability_member_date', ['member', 'unavailable_date'])
@Index('IDX_member_unavailability_date', ['unavailable_date'])
export class MemberUnavailability {
  @PrimaryColumn({
    type: 'uuid',
    default: 'uuid_generate_v4()',
    nullable: false,
    generated: true,
  })
  id: string;

  @ManyToOne(() => Members, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'member_id',
    foreignKeyConstraintName: 'FK_member_unavailability_member',
  })
  member: Members;

  @Column({ type: 'date' })
  unavailable_date: string;

  // Can be personal, so it is only shown to admins and the verified member.
  // Empty for dates blocked before reasons were required.
  @Column({ length: 200, nullable: true })
  reason: string;

  // The member's name, or the username of the admin who entered it.
  @Column()
  created_by: string;

  @Column({ default: false })
  is_verified: boolean;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'now()',
    nullable: true,
  })
  created_date: string;
}
