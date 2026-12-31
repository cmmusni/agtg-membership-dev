import { Module } from '@nestjs/common';
import { ReportsService } from './report.service';
import { ReportsController } from './report.controller';

@Module({
  imports: [],
  exports: [ReportsModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
