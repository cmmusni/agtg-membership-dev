import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  BlockDatesDto,
  UnavailabilityRangeDto,
} from './dto/memberAvailability.dto';
import { MemberAvailabilityService } from './memberAvailability.service';
import { MinistryAdminGuard } from './ministryAdmin.guard';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard, MinistryAdminGuard)
@ApiTags('Member Availability')
@Controller('/member-unavailability')
export class MemberAvailabilityController {
  constructor(private readonly service: MemberAvailabilityService) {}

  @Get()
  findAll(@Query() range: UnavailabilityRangeDto) {
    return this.service.findAll(range);
  }

  @Post()
  @ApiOperation({ summary: 'Block dates on behalf of a member' })
  block(@Body() dto: BlockDatesDto, @Request() req) {
    return this.service.block(dto, req.user.username);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
