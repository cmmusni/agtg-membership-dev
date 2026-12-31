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
import { LifeGroupTopicService } from './lifeGroupTopic.service';
import { LifeGroupTopicDto } from './dto/lifeGroupTopic.dto';
import { FilterLifeGroupTopicDto } from './dto/filter-lifeGroupTopic.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Life Group Topic')
@Controller('/life-group-topic')
export class LifeGroupTopicController {
  constructor(private readonly service: LifeGroupTopicService) {}

  @Post()
  create(@Body() createDto: LifeGroupTopicDto) {
    const response = this.service.create(createDto);
    return response;
  }

  @Get('/')
  async findAll(@Param() filterDto: FilterLifeGroupTopicDto) {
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
  update(@Param('id') id: string, @Body() updateDto: LifeGroupTopicDto) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<any> {
    return this.service.remove(id);
  }
}
