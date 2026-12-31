import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FocusGroup } from './entities/focusGroup.entity';
import { FocusGroupService } from './focusGroup.service';
import { FocusGroupController } from './focusGroup.controller';
import { FocusGroupTopic } from './entities/focusGroupTopic.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FocusGroup, FocusGroupTopic])],
  exports: [FocusGroupService],
  controllers: [FocusGroupController],
  providers: [FocusGroupService],
})
export class FocusGroupModule {}
