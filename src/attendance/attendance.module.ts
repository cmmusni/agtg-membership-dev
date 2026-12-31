import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AttendanceService } from './attendance.service';
import { AttendanceController } from './attendance.controller';
import { Attendance } from './entities/attendance.entity';
import { MemberModule } from 'src/members/member.module';

@Module({
  imports: [TypeOrmModule.forFeature([Attendance]), MemberModule],
  exports: [AttendanceService],
  controllers: [AttendanceController],
  providers: [AttendanceService],
})
export class AttendanceModule {}
