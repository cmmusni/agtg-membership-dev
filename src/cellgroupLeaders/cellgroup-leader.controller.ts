import {
  Controller,
  Post,
  Body,
  Delete,
  Param,
  Get,
  UseGuards,
} from '@nestjs/common';
import { CellgroupLeaderService } from './cellgroup-leader.service';
import { CreateCellgroupLeaderDto } from './dto/create-cellgroup-leader.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CellgroupLeader } from './entities/cellgroup-leader.entity';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { HasMembersDto } from './dto/has-members.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Cellgroup Leaders')
@Controller('/cellgroup-leaders')
export class CellgroupLeaderController {
  constructor(
    private readonly service: CellgroupLeaderService,
  ) {}

  @Post('assign')
  @ApiOperation({ summary: 'Assign a member as Cellgroup Leader' })
  @ApiBody({ type: CreateCellgroupLeaderDto })
  @ApiResponse({ status: 201, type: CellgroupLeader })
  assign(@Body() dto: CreateCellgroupLeaderDto) {
    return this.service.assign(dto);
  }

  @Get(':id/has-members')
  async hasMembers(@Param('id') leaderId: string): Promise<HasMembersDto> {
    const leaderResponse = await this.service.findOne(leaderId);

    return new HasMembersDto(leaderResponse.member.length > 0);
  }

  @Delete('unassign/:leaderId')
  @ApiOperation({ summary: 'Unassign a Cellgroup Leader by leader ID' })
  @ApiParam({ name: 'leaderId', type: String })
  @ApiResponse({ status: 200, description: 'Successfully unassigned' })
  unassign(@Param('leaderId') memberId: string) {
    return this.service.unassign(memberId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all Cellgroup Leaders' })
  @ApiResponse({ status: 200, type: [CellgroupLeader] })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one Cellgroup Leader by ID' })
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({ status: 200, type: CellgroupLeader })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
