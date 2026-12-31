import { Expose } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class EventType {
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
  @Expose()
  type: string;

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
