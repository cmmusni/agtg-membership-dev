import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { GoogleCredentialDto } from '../memberIdentity/dto/memberIdentity.dto';
import { MEMBER_SESSION_HEADER } from '../memberIdentity/memberIdentity.service';
import {
  ScheduleAssignmentDto,
  ScheduleMemberFilterDto,
  ScheduleMinistryFilterDto,
} from './dto/ministrySchedule.dto';
import { MinistryScheduleService } from './ministrySchedule.service';

// Intentionally has no login guard: the link token is what grants access.
@ApiTags('Ministry Schedule (public link)')
@Controller('/public/ministry-schedule/:token')
export class MinistryScheduleController {
  constructor(private readonly service: MinistryScheduleService) {}

  @Get()
  @ApiOperation({ summary: 'Sundays, leaders, ministries and services' })
  getForm(@Param('token') token: string) {
    return this.service.getForm(token);
  }

  @Post('leaders/:id/verify')
  @ApiOperation({ summary: 'Sign in with Google, securing the name' })
  verifyLeader(
    @Param('token') token: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { credential }: GoogleCredentialDto,
  ) {
    return this.service.verifyLeader(token, id, credential);
  }

  @Get('members')
  @ApiOperation({
    summary: 'Members, tagged with whether they can be assigned',
  })
  findMembers(
    @Param('token') token: string,
    @Query() filterDto: ScheduleMemberFilterDto,
  ) {
    return this.service.findMembers(token, filterDto);
  }

  @Get('assignments')
  @ApiOperation({ summary: 'Assignments in the month of the link' })
  findAssignments(
    @Param('token') token: string,
    @Query() { ministry }: ScheduleMinistryFilterDto,
  ) {
    return this.service.findAssignments(token, ministry);
  }

  @Get('unavailable')
  @ApiOperation({ summary: 'Who blocked dates in the month of the link' })
  findUnavailable(@Param('token') token: string) {
    return this.service.findUnavailable(token);
  }

  @Post('assignments')
  @ApiOperation({
    summary: 'Assign members to one or more Sundays; all or none are saved',
  })
  assign(
    @Param('token') token: string,
    @Body() createDto: ScheduleAssignmentDto,
    @Headers(MEMBER_SESSION_HEADER) session?: string,
  ) {
    return this.service.assign(token, createDto, session);
  }
}
