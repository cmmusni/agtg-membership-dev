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
import { UserAccessService } from './userAccess.service';
import { UserAccessDto } from './dto/userAccess.dto';
import { UserAccessMenuDto } from './dto/userAccessMenu.dto';
import { instanceToPlain } from 'class-transformer';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('User Access')
@Controller('/user-access')
export class UserAccessController {
  constructor(private readonly service: UserAccessService) {}

  @Post()
  create(@Body() createDto: UserAccessDto) {
    const response = this.service.create(createDto);
    return response;
  }
  
  @Post('/user-access-menu')
  async createUserAccessMenu(@Body() createDto: UserAccessMenuDto) {
    const response = await this.service.createUserAccessMenu(createDto);
    return response;
  }

  @Get('/')
  async findAll() {
    const response = await this.service.findAll();
    return response;
  }

  @Get('/user-access-menu')
  async findAllUserAccessMenu() {
    const response = await this.service.findUserAccessMenuAll();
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

   @Get(':id/user-access-menu')
  async findUserAccessMenuByUserAccessId(@Param('id') id: string) {
    const response = await this.service.findAllUserAccessMenuByUserAccessId(id);
    if (!response) {
      return {
        message: 'Data not found',
      };
    }
    return response;
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: UserAccessDto) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Delete('user-access-menu/:id')
  removeUserAccessMenu(@Param('id') id: string) {
    return this.service.removeUserAccessMenu(id);
  }
}
