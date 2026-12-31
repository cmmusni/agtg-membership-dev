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
import { LgFinisherService } from './lgFinisher.service';
import { LgFinisherDto } from './dto/lgFinisher.dto';
import { FilterLgFinisherDto } from './dto/filter-lgFinisher.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Life Group Finisher')
@Controller('/lg-finisher')
export class LGFinisherController {
  constructor(private readonly service: LgFinisherService) {}

  @Post()
  create(@Body() createDto: LgFinisherDto) {
    const response = this.service.create(createDto);
    return response;
  }
  
  @Post('bulk')
  bulkCreate(@Body() createDto: LgFinisherDto[]) {
    const response = this.service.bulkCreate(createDto);
    return response;
  }

  @Get('/')
  async findAll(@Query() filterDto: FilterLgFinisherDto) {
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

  @Get('/member/:memberId')
  async findByMemberId(@Param('memberId') id: string) {
    const response = await this.service.findByMemberId(id);
    if (!response) {
      return {
        message: 'Data not found',
      };
    }
    return response;
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: LgFinisherDto) {
    return this.service.update(id, updateDto);
  }

  @Delete('bulk')
  deleteMany(@Body() ids: string[]) {
    return this.service.deleteMany(ids);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
