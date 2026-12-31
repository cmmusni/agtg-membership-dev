import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MinistryDto, UpdateMinistryDto } from './dto/ministry.dto';
import { MinistryService } from './ministry.service';
import { MinistryAdminGuard } from './ministryAdmin.guard';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Ministry')
@Controller('/ministries')
export class MinistryController {
  constructor(private readonly service: MinistryService) {}

  @Post()
  @UseGuards(MinistryAdminGuard)
  create(@Body() createDto: MinistryDto) {
    return this.service.create(createDto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Patch(':id')
  @UseGuards(MinistryAdminGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateMinistryDto,
  ) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(MinistryAdminGuard)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
