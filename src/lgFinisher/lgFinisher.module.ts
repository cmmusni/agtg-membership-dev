import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LgFinisherService } from './lgFinisher.service';
import { LGFinisherController } from './lgFinisher.controller';
import { LgFinisher } from './entities/lgFinisher.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LgFinisher])],
  exports: [LgFinisherService],
  controllers: [LGFinisherController],
  providers: [LgFinisherService],
})
export class LgFinisherModule {}
