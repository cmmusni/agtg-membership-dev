import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventTypeService } from './eventType.service';
import { EventTypeController } from './eventType.controller';
import { EventType } from './entities/eventType.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EventType])],
  exports: [EventTypeService],
  controllers: [EventTypeController],
  providers: [EventTypeService],
})
export class EventTypeModule {}
