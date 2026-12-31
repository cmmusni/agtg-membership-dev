import { forwardRef, Module } from '@nestjs/common';
import { MemberController } from './member.controller';
import { MemberService } from './member.service';
import { Members } from './entities/member.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { FocusGroupModule } from '../focusGroup/focusGroup.module';
import { AreaModule } from '../area/area.module';
import { LocationModule } from '../location/location.module';
import { Attendance } from '../attendance/entities/attendance.entity';
import { CellgroupLeaderModule } from '../cellgroupLeaders/cellgroup-leader.module';
import { UPLOAD_DIR } from '../shared/utils/uploadDir';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Members,
      Attendance,
    ]),
    forwardRef(() => CellgroupLeaderModule),
    MulterModule.register({
      dest: UPLOAD_DIR,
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
