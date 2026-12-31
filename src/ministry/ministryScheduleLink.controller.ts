import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  ScheduleLinkDto,
  UpdateScheduleLinkDto,
} from './dto/ministrySchedule.dto';
import { MinistryAdminGuard } from './ministryAdmin.guard';
import { MinistryScheduleLinkService } from './ministryScheduleLink.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard, MinistryAdminGuard)
@ApiTags('Ministry Schedule Link')
@Controller('/ministry-schedule-links')
export class MinistryScheduleLinkController {
  constructor(private readonly service: MinistryScheduleLinkService) {}

  @Post()
  create(@Body() createDto: ScheduleLinkDto) {
    return this.service.create(createDto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { isActive }: UpdateScheduleLinkDto,
  ) {
    return this.service.setActive(id, isActive);
  }
}
