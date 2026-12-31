import { Expose } from 'class-transformer';
import { Area } from '../../area/entities/area.entity';
import { Location } from '../../location/entities/location.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EventType } from '../../eventType/entities/eventType.entity';

@Entity()
export class Event {
  @PrimaryColumn({
    type: 'uuid',
    default: 'uuid_generate_v4()',
    nullable: false,
    generated: true,
  })
  @Expose()
  id: string;

  @Column({
    unique: true,
  })
  @Expose({ name: 'eventName' })
  event_name: string;

  @ManyToOne(() => Location, (data) => data.id)
  @Expose()
  location: Location;

  @ManyToOne(() => Area, (data) => data.id)
  @Expose()
  area: Area;

  @ManyToOne(() => EventType, (data) => data.id)
  @Expose({ name: 'eventType' })
  event_type: Area;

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
