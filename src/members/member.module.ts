import { forwardRef, Module } from '@nestjs/common';
import { MemberController } from './member.controller';
import { MemberService } from './member.service';
import { Members } from './entities/member.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { FocusGroupModule } from '../focusGroup/focusGroup.module';
import { AreaModule } from 'src/area/area.module';
import { LocationModule } from 'src/location/location.module';
import { Attendance } from 'src/attendance/entities/attendance.entity';
import { CellgroupLeaderModule } from 'src/cellgroupLeaders/cellgroup-leader.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Members,
      Attendance,
    ]),
    forwardRef(() => CellgroupLeaderModule),
    MulterModule.register({
      dest: './tmp',
    }),
    FocusGroupModule,
    AreaModule,
    LocationModule,
  ],
  exports: [MemberService, TypeOrmModule.forFeature([Members])],
  controllers: [MemberController],
  providers: [MemberService],
})
export class MemberModule {}
