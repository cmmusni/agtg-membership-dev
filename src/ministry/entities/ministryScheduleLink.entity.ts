import { Expose } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum ScheduleLinkType {
  /** Cellgroup leaders assign members. */
  ASSIGNMENT = 'assignment',
  /** Members block the dates they are not available. */
  AVAILABILITY = 'availability',
}

@Entity()
export class MinistryScheduleLink {
  @PrimaryColumn({
    type: 'uuid',
    default: 'uuid_generate_v4()',
    nullable: false,
    generated: true,
  })
  @Expose()
  id: string;

  @Column({ unique: true })
  @Expose()
  token: string;

  @Column({ default: ScheduleLinkType.ASSIGNMENT })
  @Expose()
  type: string;

  // YYYY-MM
  @Column({ length: 7 })
  @Expose()
  month: string;

  @Column({ default: true })
  @Expose({ name: 'isActive' })
  is_active: boolean;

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
