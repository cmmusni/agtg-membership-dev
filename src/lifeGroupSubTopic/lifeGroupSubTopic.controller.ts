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
import { LifeGroupSubTopicService } from './lifeGroupSubTopic.service';
import { LifeGroupSubTopicDto } from './dto/lifeGroupSubTopic.dto';
import { FilterLifeGroupSubTopicDto } from './dto/filter-lifeGroupSubTopic.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Life Group Sub Topic')
@Controller('/sub-topics')
export class LifeGroupSubTopicController {
  constructor(private readonly service: LifeGroupSubTopicService) {}

  @Post()
  create(@Body() createDto: LifeGroupSubTopicDto) {
    const response = this.service.create(createDto);
    return response;
  }

  @Get('/')
  async findAll(@Query() filterDto: FilterLifeGroupSubTopicDto) {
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
  update(@Param('id') id: string, @Body() updateDto: LifeGroupSubTopicDto) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
