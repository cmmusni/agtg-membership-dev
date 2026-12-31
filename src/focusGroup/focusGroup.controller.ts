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
import { FocusGroupService } from './focusGroup.service';
import { FocusGroupDto } from './dto/focusGroup.dto';
import { FocusGroupTopicDto } from './dto/focusGroupTopic.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Focus Group')
@Controller('/focus-group')
export class FocusGroupController {
  constructor(private readonly service: FocusGroupService) {}

  @Post()
  create(@Body() createDto: FocusGroupDto) {
    const response = this.service.create(createDto);
    return response;
  }

  @Post('/topic')
  createTopic(@Body() createDto: FocusGroupTopicDto) {
    const response = this.service.createGroupTopic(createDto);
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

  @Get('/:id/topic')
  async findAllByTopicId(@Param('id') focusGroupId: string) {
    const response = await this.service.findTopicByGroupId(focusGroupId);
    return response;
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: FocusGroupDto) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Delete('/:id/topic/:topicId')
  removeTopic(@Param('topicId') topicId: string) {
    return this.service.removeTopic(topicId);
  }
}
