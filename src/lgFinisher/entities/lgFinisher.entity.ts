import { Expose } from 'class-transformer';
import { Members } from '../../members/entities/member.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { LifeGroupSubTopic } from '../../lifeGroupSubTopic/entities/lifeGroupSubTopic.entity';

@Entity()
export class LgFinisher {
  @PrimaryColumn({
    type: 'uuid',
    default: 'uuid_generate_v4()',
    nullable: false,
    generated: true,
  })
  @Expose()
  id: string;

  @ManyToOne(() => LifeGroupSubTopic, (data) => data.id)
  @Expose()
  lifeGroupSubTopic: LifeGroupSubTopic;

  @ManyToOne(() => Members, (data) => data.id)
  @Expose()
  member: Members;

  @Column({
    nullable: true
  })
  @Expose({ name: 'finishDate' })
  finish_date: Date;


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
