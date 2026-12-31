import { Expose, Type } from 'class-transformer';
import { Members } from '../../members/entities/member.entity';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToMany, ManyToOne, JoinColumn, OneToOne } from 'typeorm';
import { CellgroupLeader } from './cellgroup-leader.entity';

@Entity()
export class CellgroupLeaderMember {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => CellgroupLeader, (data) => data.cg_leader)
    @Expose({ name: 'leaderId' })
    @JoinColumn({ name: 'leader_id' })
    leader: CellgroupLeader;

    @OneToOne(() => Members, (data) => data.id)
    @Expose({ name: 'memberId' })
    @JoinColumn({ name: 'member_id' })
    member: Members;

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