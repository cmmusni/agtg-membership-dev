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
import { LocationService } from './location.service';
import { LocationDto } from './dto/location.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Location')
@Controller('/locations')
export class LocationController {
  constructor(private readonly service: LocationService) {}

  @Post()
  create(@Body() createDto: LocationDto) {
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
  update(@Param('id') id: string, @Body() updateDto: LocationDto) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
