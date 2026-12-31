import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Event } from '../../events/entities/event.entity';
import { Members } from '../../members/entities/member.entity';
import { Ministry } from './ministry.entity';

@Entity()
@Unique('UQ_ministry_assignment_member_date_ministry_event', [
  'member',
  'assignment_date',
  'ministry',
  'event',
])
@Index('IDX_ministry_assignment_date', ['assignment_date'])
export class MinistryAssignment {
  @PrimaryColumn({
    type: 'uuid',
    default: 'uuid_generate_v4()',
    nullable: false,
    generated: true,
  })
  id: string;

  @ManyToOne(() => Ministry, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'ministry_id',
    foreignKeyConstraintName: 'FK_ministry_assignment_ministry',
  })
  ministry: Ministry;

  @ManyToOne(() => Members, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'member_id',
    foreignKeyConstraintName: 'FK_ministry_assignment_member',
  })
  member: Members;

  @ManyToOne(() => Event, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'event_id',
    foreignKeyConstraintName: 'FK_ministry_assignment_event',
  })
  event: Event;

  // Calendar date (YYYY-MM-DD), kept as a string to avoid timezone shifts.
  @Column({ type: 'date' })
  assignment_date: string;

  // Name is stored as it was, so the record survives renames and deletions.
  @Column({ nullable: true })
  assigned_by_name: string;

  // Whether that leader had signed in with Google.
  @Column({ default: false })
  assigned_by_verified: boolean;

  // Set when a cellgroup leader assigned through a public link.
  @ManyToOne(() => Members, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({
    name: 'assigned_by_member_id',
    foreignKeyConstraintName: 'FK_ministry_assignment_assigned_by',
  })
  assigned_by_member: Members;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'now()',
    nullable: true,
  })
  created_date: string;

  @UpdateDateColumn({
    type: 'timestamp',
    onUpdate: 'now()',
    nullable: true,
  })
  updated_date: string;
}
