import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LifeGroupSubTopicService } from './lifeGroupSubTopic.service';
import { LifeGroupSubTopicController } from './lifeGroupSubTopic.controller';
import { LifeGroupSubTopic } from './entities/lifeGroupSubTopic.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LifeGroupSubTopic])],
  exports: [LifeGroupSubTopicService],
  controllers: [LifeGroupSubTopicController],
  providers: [LifeGroupSubTopicService],
})
export class LifeGroupSubTopicModule {}
