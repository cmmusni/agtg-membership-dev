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
import { EventTypeService } from './eventType.service';
import { EventTypeDto } from './dto/eventType.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Event Type')
@Controller('/event-types')
export class EventTypeController {
  constructor(private readonly service: EventTypeService) {}

  @Post()
  create(@Body() createDto: EventTypeDto) {
    const response = this.service.create(createDto);
    return response;
  }

  @Get('/')
  async findAll() {
    const response = await this.service.findAll();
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
  update(@Param('id') id: string, @Body() updateDto: EventTypeDto) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
