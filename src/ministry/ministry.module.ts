import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CellgroupLeader } from '../cellgroupLeaders/entities/cellgroup-leader.entity';
import { EventModule } from '../events/event.module';
import { MemberIdentityModule } from '../memberIdentity/memberIdentity.module';
import { Members } from '../members/entities/member.entity';
import { MemberUnavailability } from './entities/memberUnavailability.entity';
import { Ministry } from './entities/ministry.entity';
import { MinistryAssignment } from './entities/ministryAssignment.entity';
import { MinistryScheduleLink } from './entities/ministryScheduleLink.entity';
import { MemberAvailabilityController } from './memberAvailability.controller';
import { MemberAvailabilityService } from './memberAvailability.service';
import { MinistryController } from './ministry.controller';
import { MinistryService } from './ministry.service';
import { MinistryAssignmentController } from './ministryAssignment.controller';
import { MinistryAssignmentService } from './ministryAssignment.service';
import { MinistryScheduleController } from './ministrySchedule.controller';
import { MinistryScheduleService } from './ministrySchedule.service';
import { MinistryScheduleLinkController } from './ministryScheduleLink.controller';
import { MinistryScheduleLinkService } from './ministryScheduleLink.service';
import { PublicAvailabilityController } from './publicAvailability.controller';
import { PublicAvailabilityService } from './publicAvailability.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Ministry,
      MinistryAssignment,
      MinistryScheduleLink,
      MemberUnavailability,
      Members,
      CellgroupLeader,
    ]),
    EventModule,
    MemberIdentityModule,
  ],
  controllers: [
    MinistryController,
    MinistryAssignmentController,
    MinistryScheduleLinkController,
    MinistryScheduleController,
    MemberAvailabilityController,
    PublicAvailabilityController,
  ],
  providers: [
    MinistryService,
    MinistryAssignmentService,
    MinistryScheduleService,
    MinistryScheduleLinkService,
    MemberAvailabilityService,
    PublicAvailabilityService,
  ],
})
export class MinistryModule {}
