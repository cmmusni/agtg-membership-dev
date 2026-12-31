import { Expose } from 'class-transformer';

import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserAccess } from './userAccess.entity';
import { Menu } from '../../menu/entities/menu.entity';

@Entity()
export class UserAccessMenu {
  @PrimaryColumn({
    type: 'uuid',
    default: 'uuid_generate_v4()',
    nullable: false,
    generated: true,
  })
  @Expose()
  id: string;

  @ManyToOne(() => UserAccess, (data) => data.id)
  @Expose({ name: 'userAccess' })
  user_access: UserAccess;

  @ManyToOne(() => Menu, (data) => data.id)
  @Expose()
  menu: Menu;
    
  @Column({ default: false })
  @Expose({ name: 'isAdmin', })
  is_admin: boolean;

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
