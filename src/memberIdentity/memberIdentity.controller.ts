import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MinistryAdminGuard } from '../ministry/ministryAdmin.guard';
import { MemberIdentityService } from './memberIdentity.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard, MinistryAdminGuard)
@ApiTags('Secured Names')
@Controller('/member-identities')
export class MemberIdentityController {
  constructor(private readonly service: MemberIdentityService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Unlink the Google account, reopening the name' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
