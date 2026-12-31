import { Expose } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Ministry {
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
  name: string;

  @Column({ type: 'int', default: 0 })
  @Expose({ name: 'sortOrder' })
  sort_order: number;

  // Whether members serving here may also serve elsewhere on the same date.
  @Column({ default: false })
  @Expose({ name: 'allowOtherMinistries' })
  allow_other_ministries: boolean;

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
