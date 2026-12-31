import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { GoogleCredentialDto } from '../memberIdentity/dto/memberIdentity.dto';
import { MEMBER_SESSION_HEADER } from '../memberIdentity/memberIdentity.service';
import {
  MemberSearchDto,
  SetUnavailableDatesDto,
} from './dto/memberAvailability.dto';
import { PublicAvailabilityService } from './publicAvailability.service';

// Intentionally has no login guard: the link token is what grants access.
@ApiTags('Member Availability (public link)')
@Controller('/public/member-availability/:token')
export class PublicAvailabilityController {
  constructor(private readonly service: PublicAvailabilityService) {}

  @Get()
  getForm(@Param('token') token: string) {
    return this.service.getForm(token);
  }

  @Get('assignments')
  @ApiOperation({ summary: 'Assignments in the month of the link' })
  findAssignments(@Param('token') token: string) {
    return this.service.findAssignments(token);
  }

  @Get('unavailable')
  @ApiOperation({ summary: 'Who blocked dates in the month of the link' })
  findUnavailable(@Param('token') token: string) {
    return this.service.findUnavailable(token);
  }

  @Get('members')
  @ApiOperation({ summary: 'Find a member by part of their name' })
  search(@Param('token') token: string, @Query() { name }: MemberSearchDto) {
    return this.service.search(token, name);
  }

  @Post('members/:id/verify')
  @ApiOperation({ summary: 'Sign in with Google, securing the name' })
  verify(
    @Param('token') token: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { credential }: GoogleCredentialDto,
  ) {
    return this.service.verifyMember(token, id, credential);
  }

  @Get('members/:id/dates')
  getDates(
    @Param('token') token: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Headers(MEMBER_SESSION_HEADER) session?: string,
  ) {
    return this.service.getDates(token, id, session);
  }

  @Put('members/:id/dates')
  @ApiOperation({ summary: 'Replace the blocked Sundays of a member' })
  setDates(
    @Param('token') token: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { dates }: SetUnavailableDatesDto,
    @Headers(MEMBER_SESSION_HEADER) session?: string,
  ) {
    return this.service.setDates(token, id, dates, session);
  }
}
