import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { EventService } from './event.service';
import { EventDto } from './dto/event.dto';
import { FilterEventDto } from './dto/filter-event.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Event')
@Controller('/events')
export class EventController {
  constructor(private readonly service: EventService) {}

  @Post()
  create(@Body() createDto: EventDto) {
    const response = this.service.create(createDto);
    return response;
  }

  @Get('/')
  async findAll(@Param() filterDto: FilterEventDto) {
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
  update(@Param('id') id: string, @Body() updateDto: EventDto) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
