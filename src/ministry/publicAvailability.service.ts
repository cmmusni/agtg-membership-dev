import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { EventService } from '../events/event.service';
import { MemberIdentityService } from '../memberIdentity/memberIdentity.service';
import { Members } from '../members/entities/member.entity';
import { ASSIGNABLE } from './assignableMember';
import {
  AvailabilityFormDto,
  BlockedDateInputDto,
  MemberSearchResultDto,
} from './dto/memberAvailability.dto';
import {
  EventSummaryDto,
  MinistrySummaryDto,
} from './dto/ministryResponse.dto';
import { ScheduleLinkType } from './entities/ministryScheduleLink.entity';
import { MemberAvailabilityService } from './memberAvailability.service';
import { MinistryService } from './ministry.service';
import { MinistryAssignmentService } from './ministryAssignment.service';
import {
  MinistryScheduleLinkService,
  monthRange,
  upcomingSundays,
} from './ministryScheduleLink.service';

const MAX_RESULTS = 10;

/** Lets members block their own dates through a monthly public link. */
@Injectable()
export class PublicAvailabilityService {
  constructor(
    private readonly linkService: MinistryScheduleLinkService,
    private readonly availabilityService: MemberAvailabilityService,
    private readonly identityService: MemberIdentityService,
    private readonly ministryService: MinistryService,
    private readonly eventService: EventService,
    private readonly assignmentService: MinistryAssignmentService,
    @InjectRepository(Members)
    private readonly membersRepository: Repository<Members>,
  ) {}

  async getForm(token: string) {
    const { month } = await this.getLink(token);
    const [ministries, events] = await Promise.all([
      this.ministryService.findAll(),
      this.eventService.findAll(null),
    ]);
    return new AvailabilityFormDto({
      month,
      dates: upcomingSundays(month),
      googleClientId: this.identityService.googleClientId,
      ministries: ministries.map((item) => new MinistrySummaryDto(item)),
      events: events
        .map((item) => new EventSummaryDto(item))
        .sort((a, b) => a.eventName.localeCompare(b.eventName)),
    });
  }

  /** The month's schedule, without who made each assignment. */
  async findAssignments(token: string) {
    const { month } = await this.getLink(token);
    const assignments = await this.assignmentService.findAll(monthRange(month));
    assignments.forEach((item) => {
      item.assignedBy = null;
      item.isVerified = false;
    });
    return assignments;
  }

  async findUnavailable(token: string) {
    const { month } = await this.getLink(token);
    return this.availabilityService.findAllPublic(monthRange(month));
  }

  async search(token: string, name: string) {
    await this.getLink(token);
    // Escaped so that typing % cannot list everyone.
    const term = name.replace(/[\\%_]/g, '\\$&');
    const [members, securedIds] = await Promise.all([
      this.membersRepository.find({
        select: ['id', 'name'],
        where: { ...ASSIGNABLE, name: ILike(`%${term}%`) },
        order: { name: 'ASC' },
        take: MAX_RESULTS,
      }),
      this.identityService.findSecuredMemberIds(),
    ]);
    return members.map(
      (member) => new MemberSearchResultDto(member, securedIds.has(member.id)),
    );
  }

  async verifyMember(token: string, memberId: string, credential: string) {
    await this.getLink(token);
    const member = await this.membersRepository.findOne({
      where: { id: memberId, ...ASSIGNABLE },
    });
    if (!member) throw new NotFoundException('Active member not found');
    return this.identityService.verify(member, credential);
  }

  async getDates(token: string, memberId: string, session?: string) {
    const { month } = await this.getLink(token);
    const isVerified = await this.identityService.assertCanActAs(
      memberId,
      session,
    );
    return this.availabilityService.findMemberDates(
      memberId,
      upcomingSundays(month),
      isVerified,
    );
  }

  async setDates(
    token: string,
    memberId: string,
    dates: BlockedDateInputDto[],
    session?: string,
  ) {
    const { month } = await this.getLink(
      token,
      dates.map(({ date }) => date),
    );
    const isVerified = await this.identityService.assertCanActAs(
      memberId,
      session,
    );
    return this.availabilityService.setMemberDates(
      memberId,
      upcomingSundays(month),
      dates,
      isVerified,
    );
  }

  private getLink(token: string, dates?: string[]) {
    return this.linkService.getUsable(
      token,
      ScheduleLinkType.AVAILABILITY,
      dates,
    );
  }
}
