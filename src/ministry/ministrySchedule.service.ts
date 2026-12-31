import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CellgroupLeader } from '../cellgroupLeaders/entities/cellgroup-leader.entity';
import { EventService } from '../events/event.service';
import { MemberIdentityService } from '../memberIdentity/memberIdentity.service';
import {
  EventSummaryDto,
  MinistrySummaryDto,
} from './dto/ministryResponse.dto';
import {
  ScheduleAssignmentDto,
  ScheduleFormDto,
  ScheduleLeaderDto,
  ScheduleMemberFilterDto,
} from './dto/ministrySchedule.dto';
import { ScheduleLinkType } from './entities/ministryScheduleLink.entity';
import { MemberAvailabilityService } from './memberAvailability.service';
import { MinistryService } from './ministry.service';
import { MinistryAssignmentService } from './ministryAssignment.service';
import {
  MinistryScheduleLinkService,
  monthRange,
  upcomingSundays,
} from './ministryScheduleLink.service';

/** Lets cellgroup leaders assign members through a monthly public link. */
@Injectable()
export class MinistryScheduleService {
  constructor(
    private readonly linkService: MinistryScheduleLinkService,
    @InjectRepository(CellgroupLeader)
    private readonly leaderRepository: Repository<CellgroupLeader>,
    private readonly ministryService: MinistryService,
    private readonly eventService: EventService,
    private readonly assignmentService: MinistryAssignmentService,
    private readonly identityService: MemberIdentityService,
    private readonly availabilityService: MemberAvailabilityService,
  ) {}

  async getForm(token: string) {
    const { month } = await this.getLink(token);
    const [leaders, ministries, events, securedIds] = await Promise.all([
      this.leaderRepository.find({
        where: { cg_leader: { is_archived: false } },
        relations: ['cg_leader'],
        order: { cg_leader: { name: 'ASC' } },
      }),
      this.ministryService.findAll(),
      this.eventService.findAll(null),
      this.identityService.findSecuredMemberIds(),
    ]);
    return new ScheduleFormDto({
      month,
      dates: upcomingSundays(month),
      googleClientId: this.identityService.googleClientId,
      leaders: leaders.map(
        (item) =>
          new ScheduleLeaderDto(item, securedIds.has(item.cg_leader.id)),
      ),
      ministries: ministries.map((item) => new MinistrySummaryDto(item)),
      events: events
        .map((item) => new EventSummaryDto(item))
        .sort((a, b) => a.eventName.localeCompare(b.eventName)),
    });
  }

  async verifyLeader(token: string, leaderId: string, credential: string) {
    await this.getLink(token);
    const leader = await this.getLeader(leaderId);
    return this.identityService.verify(leader.cg_leader, credential);
  }

  /** Everyone, tagged with whether they can still be assigned. */
  async findMembers(token: string, filter: ScheduleMemberFilterDto) {
    await this.getLink(token, [filter.date]);
    return this.assignmentService.findAssignableMembers(filter);
  }

  async findAssignments(token: string, ministry?: string) {
    const { month } = await this.getLink(token);
    return this.assignmentService.findAll({ ...monthRange(month), ministry });
  }

  async findUnavailable(token: string) {
    const { month } = await this.getLink(token);
    return this.availabilityService.findAllPublic(monthRange(month));
  }

  async assign(
    token: string,
    { leader: leaderId, ministry, slots }: ScheduleAssignmentDto,
    session?: string,
  ) {
    await this.getLink(
      token,
      slots.map(({ date }) => date),
    );
    const { cg_leader: member } = await this.getLeader(leaderId);
    const isVerified = await this.identityService.assertCanActAs(
      member.id,
      session,
    );
    return this.assignmentService.createMany(ministry, slots, {
      name: member.name,
      member,
      isVerified,
    });
  }

  private getLink(token: string, dates?: string[]) {
    return this.linkService.getUsable(
      token,
      ScheduleLinkType.ASSIGNMENT,
      dates,
    );
  }

  private async getLeader(id: string) {
    const leader = await this.leaderRepository.findOne({
      where: { id, cg_leader: { is_archived: false } },
      relations: ['cg_leader'],
    });
    if (!leader) throw new NotFoundException('Cellgroup leader not found');
    return leader;
  }
}
