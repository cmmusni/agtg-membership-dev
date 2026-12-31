import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { ReportsService } from './report.service';
import { AttendanceSummaryFilterDto } from './dto/attendanceSummary.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Reports')
@Controller('/report')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}

  @Get('/attendance-summary')
  @ApiQuery({ name: 'year', required: false, description: 'Filter by year' })
  @ApiQuery({ name: 'area', required: false, description: 'Filter by area' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by type' })
  async attendanceSummary(@Query() filterDto: AttendanceSummaryFilterDto) {
    const response = await this.service.attendanceSummary(filterDto);
    return response;
  }
}
