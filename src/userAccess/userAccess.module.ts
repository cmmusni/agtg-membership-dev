import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserAccessService } from './userAccess.service';
import { UserAccessController } from './userAccess.controller';
import { UserAccess } from './entities/userAccess.entity';
import { UserAccessMenu } from './entities/userAccessMenu.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserAccess, UserAccessMenu])],
  exports: [UserAccessService],
  controllers: [UserAccessController],
  providers: [UserAccessService],
})
export class UserAccessModule {}
