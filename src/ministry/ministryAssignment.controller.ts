import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  FilterAssignableMemberDto,
  FilterMinistryAssignmentDto,
  MinistryAssignmentDto,
  UpdateMinistryAssignmentDto,
} from './dto/ministryAssignment.dto';
import { MinistryAdminGuard } from './ministryAdmin.guard';
import { MinistryAssignmentService } from './ministryAssignment.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Ministry Assignment')
@Controller('/ministry-assignments')
export class MinistryAssignmentController {
  constructor(private readonly service: MinistryAssignmentService) {}

  @Post()
  @UseGuards(MinistryAdminGuard)
  @ApiOperation({ summary: 'Assign a member to a ministry on a date' })
  create(@Body() createDto: MinistryAssignmentDto, @Request() req) {
    return this.service.create(createDto, { name: req.user.username });
  }

  @Get()
  @ApiOperation({ summary: 'List assignments in a date range (calendar)' })
  findAll(@Query() filterDto: FilterMinistryAssignmentDto) {
    return this.service.findAllForAdmin(filterDto);
  }

  @Get('members')
  @ApiOperation({ summary: 'List members tagged as assigned or not on a date' })
  findAssignableMembers(@Query() filterDto: FilterAssignableMemberDto) {
    return this.service.findAssignableMembers(filterDto);
  }

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Patch(':id')
  @UseGuards(MinistryAdminGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateMinistryAssignmentDto,
  ) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(MinistryAdminGuard)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
