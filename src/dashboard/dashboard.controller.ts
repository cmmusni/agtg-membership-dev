import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { DashboardService } from './dashboard.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Dashboard')
@Controller('/dashboard')
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get('/member-count')
  async memberCount() {
    const response = await this.service.membersCount();
    return response;
  }

  @Get('/member-area-count')
  async memberAreaCount() {
    const response = await this.service.membersCountPerArea();

    return response;
  }

  @Get('/attendance-count')
  async attendanceCount(@Query() filterDto: { year?: number }) {
    const response = await this.service.attendanceCount(filterDto?.year);
    
    return response;
  }
}
