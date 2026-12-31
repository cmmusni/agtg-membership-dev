import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LifeGroupTopicController } from './lifeGroupTopic.controller';
import { LifeGroupTopic } from './entities/lifeGroupTopic.entity';
import { LifeGroupTopicService } from './lifeGroupTopic.service';

@Module({
  imports: [TypeOrmModule.forFeature([LifeGroupTopic])],
  exports: [LifeGroupTopicService],
  controllers: [LifeGroupTopicController],
  providers: [LifeGroupTopicService],
})
export class LifeGroupTopicModule {}
