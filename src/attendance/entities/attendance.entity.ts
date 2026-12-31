import { Expose } from 'class-transformer';
import { Members } from '../../members/entities/member.entity';
import { Schedule } from '../../schedule/entities/schedule.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum AttendanceType {
  Regular = 'regular',
  FirstTimer = 'first-timer',
  Timer = 'timer',
}

@Entity()
export class Attendance {
  @PrimaryColumn({
    type: 'uuid',
    default: 'uuid_generate_v4()',
    nullable: false,
    generated: true,
  })
  @Expose()
  id: string;

  @ManyToOne(() => Schedule, (data) => data.id)
  @Expose()
  schedule: Schedule;

  @ManyToOne(() => Members, (data) => data.id)
  @Expose()
  member: Members;

  @Column({
    type: 'enum',
    enum: AttendanceType,
    default: AttendanceType.Regular,
  })
  @Expose({ name: 'attendanceType' })
  attendance_type: AttendanceType;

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
