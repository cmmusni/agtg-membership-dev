import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
} from 'typeorm';
import { Members } from '../../members/entities/member.entity';

/** Marks a member's name as secured by one Google account. */
@Entity()
@Unique('UQ_member_identity_member', ['member'])
export class MemberIdentity {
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
    foreignKeyConstraintName: 'FK_member_identity_member',
  })
  member: Members;

  // Google's permanent account ID. Not unique, because relatives who share an
  // email address may secure their names with the same account.
  @Column()
  google_sub: string;

  @Column()
  email: string;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'now()',
    nullable: true,
  })
  created_date: string;
}
