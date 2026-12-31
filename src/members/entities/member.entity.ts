import { Expose } from 'class-transformer';
import { Area } from '../../area/entities/area.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Location } from '../../location/entities/location.entity';
import { FocusGroup } from '../../focusGroup/entities/focusGroup.entity';
import { IsOptional } from 'class-validator';
import { CellgroupLeaderMember } from '../../cellgroupLeaders/entities/cellgroup-leader-member.entity';

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
}

export enum MemberType {
  INTERNAL = 'internal',
  EXTERNAL = 'external',
}

export enum ExternalMemberType {
  MEMBER = 'member',
  LG_NON_MEMBER = 'lg_non_member',
}

@Entity()
export class Members {
  @PrimaryColumn({
    type: 'uuid',
    default: 'uuid_generate_v4()',
    nullable: false,
    generated: true,
  })
  @Expose()
  id: string;

  @Column()
  @Expose()
  name: string;

  @Column()
  @Expose()
  birthday: Date;

  @Column({
    type: 'enum',
    enum: Gender,
    default: Gender.MALE,
  })
  @Expose()
  gender: string;

  @Column({
    type: 'enum',
    enum: MemberType,
    default: MemberType.INTERNAL,
  })
  @Expose({ name: 'memberType' })
  member_type: string;

  @Column({
    type: 'enum',
    enum: ExternalMemberType,
    default: ExternalMemberType.MEMBER,
  })
  @Expose({ name: 'externalMemberType' })
  external_member_type: string;

  @Column({
    nullable: true,
  })
  @Expose()
  age: string;

  @Column({
    nullable: true,
  })
  @Expose()
  email: string;

  @Column({
    nullable: true,
  })
  @Expose()
  address: string;

  @Column({
    nullable: true,
  })
  @Expose()
  nickname: string;

  @Column()
  @Expose({ name: 'contactNumber' })
  contact_number: string;

  @Column()
  @Expose({ name: 'invitedBy' })
  invited_by: string;

  @Column({
    nullable: true,
  })
  @Expose({ name: 'cellgroupLeader' })
  cellgroup_leader: string;

  @Column({
    nullable: true,
  })
  @Expose({ name: 'emergencyContact' })
  emergency_contact: string;

  @Column({
    nullable: true,
  })
  @Expose({ name: 'emergencyContactNumber' })
  emergency_contact_number: string;

  @Column({
    nullable: true,
  })
  @Expose({ name: 'emergencyContactRelationship' })
  emergency_contact_relationship: string;

  @ManyToOne(() => Area, (data) => data.id)
  @Expose()
  area: Area;

  @ManyToOne(() => Location, (data) => data.id)
  @Expose()
  location: Location;

  @ManyToOne(() => FocusGroup, (data) => data.id)
  @Expose({ name: 'focusGroup' })
  focus_group: FocusGroup;

  @Column()
  @Expose({ name: 'facebookName' })
  facebook_name: string;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'now()',
    nullable: true,
  })
  @Expose({ name: 'createdDate' })
  created_date: string;

  @UpdateDateColumn({
    type: 'timestamp',
    onUpdate: 'now()',
    nullable: true,
  })
  @Expose({ name: 'updatedDate' })
  updated_date: string;

  @IsOptional()
  @Column({
    default: false,
  })
  @Expose({ name: 'isArchived' })
  is_archived: boolean;


  @IsOptional()
  @OneToOne(() => CellgroupLeaderMember, (data) => data.member)
  @Expose({ name: 'leader' })
  leader: CellgroupLeaderMember;
}
