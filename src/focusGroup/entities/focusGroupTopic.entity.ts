import { Expose } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { FocusGroup } from './focusGroup.entity';
import { LifeGroupTopic } from '../../lifeGroupTopic/entities/lifeGroupTopic.entity';

@Entity('focusgroup_topic')
export class FocusGroupTopic {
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

  @ManyToOne(() => FocusGroup, (data) => data.id)
  @Expose({ name: 'focusGroup' })
  focus_group: FocusGroup;
}
