import { forwardRef, Module } from '@nestjs/common';
import { CellgroupLeaderService } from './cellgroup-leader.service';
import { CellgroupLeaderController } from './cellgroup-leader.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CellgroupLeader } from './entities/cellgroup-leader.entity';
import { CellgroupLeaderMember } from './entities/cellgroup-leader-member.entity';
import { Members } from '../../src/members/entities/member.entity';
import { MemberModule } from '../members/member.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CellgroupLeader, CellgroupLeaderMember]),
    forwardRef(() => MemberModule),
  ],
  exports: [CellgroupLeaderService],
  controllers: [CellgroupLeaderController],
  providers: [CellgroupLeaderService],
})
export class CellgroupLeaderModule {}
