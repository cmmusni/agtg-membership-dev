import { Expose } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { LifeGroupTopic } from '../../lifeGroupTopic/entities/lifeGroupTopic.entity';

@Entity()
export class LifeGroupSubTopic {
  @PrimaryColumn({
    type: 'uuid',
    default: 'uuid_generate_v4()',
    nullable: false,
    generated: true,
  })
  @Expose()
  id: string;

  @ManyToOne(() => LifeGroupTopic, (data) => data.id)
  @Expose({ name: 'lifeGroupTopic' })
  life_group_topic: LifeGroupTopic;

  @Column()
  @Expose()
  name: string;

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
