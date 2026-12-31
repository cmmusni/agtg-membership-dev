import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AttendanceService } from './attendance.service';
import { AttendanceDto } from './dto/attendance.dto';
import { FilterAttendanceDto } from './dto/filter-attendance.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Attendance')
@Controller('/attendance')
export class AttendanceController {
  constructor(private readonly service: AttendanceService) {}

  @Post()
  create(@Body() createDto: AttendanceDto) {
    const response = this.service.create(createDto);
    return response;
  }

  @Get('/')
  async findAll(@Query() filterDto: FilterAttendanceDto) {
    const response = await this.service.findAll(filterDto);
    return response;
  }

  @Get('/:id')
  async findById(@Param('id') id: string) {
    const response = await this.service.findById(id);
    if (!response) {
      return {
        message: 'Data not found',
      };
    }
    return response;
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: AttendanceDto) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
