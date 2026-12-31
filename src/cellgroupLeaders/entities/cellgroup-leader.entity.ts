import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Column,
  OneToMany,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { CellgroupLeaderMember } from './cellgroup-leader-member.entity';
import { Members } from '../../members/entities/member.entity';

@Entity()
export class CellgroupLeader {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  @Expose()
  id: string;

  @Column({
    nullable: true,
  })
  @Expose()
  nickname: string;

  @ApiProperty({
    type: () => Members
  })
  @OneToOne(() => Members, (data) => data.id)
  @Expose({ name: 'cgLeader' })
  @Type(() => Members)
  @JoinColumn({ name: 'member_id' })
  cg_leader: Members;

  @OneToMany(() => CellgroupLeaderMember, (data) => data.leader)
  @Expose({ name: 'member' })
  member: CellgroupLeaderMember[];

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
}
