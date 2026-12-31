import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [],
  exports: [DashboardModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
