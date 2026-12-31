import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { Event } from '../../events/entities/event.entity';
import { Members } from '../../members/entities/member.entity';
import { Ministry } from '../entities/ministry.entity';
import { MinistryAssignment } from '../entities/ministryAssignment.entity';

export class MinistrySummaryDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  allowOtherMinistries: boolean;

  constructor(ministry: Ministry) {
    this.id = ministry?.id;
    this.name = ministry?.name;
    this.allowOtherMinistries = ministry?.allow_other_ministries;
  }
}

export class EventSummaryDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  eventName: string;

  constructor(event: Event) {
    this.id = event?.id;
    this.eventName = event?.event_name;
  }
}

// Deliberately omits contact details: schedulers only need to identify members.
export class MemberSummaryDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty({ nullable: true })
  @Expose()
  nickname: string;

  constructor(member: Members) {
    this.id = member?.id;
    this.name = member?.name;
    this.nickname = member?.nickname;
  }
}

export class MinistryAssignmentResponseDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty({ example: '2027-01-03' })
  @Expose()
  date: string;

  @ApiProperty()
  @Expose()
  event: EventSummaryDto;

  @ApiProperty()
  @Expose()
  ministry: MinistrySummaryDto;

  @ApiProperty()
  @Expose()
  member: MemberSummaryDto;

  @ApiProperty({
    nullable: true,
    description: 'Selected cellgroup leader, or username of the admin',
  })
  @Expose()
  assignedBy: string;

  @ApiProperty({ description: 'Whether the leader signed in with Google' })
  @Expose()
  isVerified: boolean;

  @ApiProperty({
    description: 'The member blocked this date after being assigned (admins)',
  })
  @Expose()
  isMemberUnavailable: boolean;

  constructor(assignment: MinistryAssignment, isMemberUnavailable = false) {
    this.id = assignment?.id;
    this.date = assignment?.assignment_date;
    this.event = new EventSummaryDto(assignment?.event);
    this.ministry = new MinistrySummaryDto(assignment?.ministry);
    this.member = new MemberSummaryDto(assignment?.member);
    this.assignedBy = assignment?.assigned_by_name;
    this.isVerified = assignment?.assigned_by_verified;
    this.isMemberUnavailable = isMemberUnavailable;
  }
}

export class MemberDayAssignmentDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  event: EventSummaryDto;

  @ApiProperty()
  @Expose()
  ministry: MinistrySummaryDto;

  constructor(assignment: MinistryAssignment) {
    this.id = assignment?.id;
    this.event = new EventSummaryDto(assignment?.event);
    this.ministry = new MinistrySummaryDto(assignment?.ministry);
  }
}

export class AssignableMemberDto extends MemberSummaryDto {
  @ApiProperty({ description: 'Has at least one ministry on the date' })
  @Expose()
  isAssigned: boolean;

  @ApiProperty({ description: 'Can be given a (further) ministry on the date' })
  @Expose()
  canAssign: boolean;

  @ApiProperty({ description: 'The member blocked the date' })
  @Expose()
  isUnavailable: boolean;

  @ApiProperty({ type: [MemberDayAssignmentDto] })
  @Expose()
  assignments: MemberDayAssignmentDto[];

  constructor(
    member: Members,
    assignments: MinistryAssignment[] = [],
    canAssign = true,
    isUnavailable = false,
  ) {
    super(member);
    this.isAssigned = assignments?.length > 0;
    this.canAssign = canAssign;
    this.isUnavailable = isUnavailable;
    this.assignments = assignments?.map(
      (item) => new MemberDayAssignmentDto(item),
    );
  }
}

export class DeletedResponseDto {
  @ApiProperty()
  @Expose()
  message: string;

  @ApiProperty()
  @Expose()
  id: string;

  constructor(id: string) {
    this.message = 'Successfully deleted';
    this.id = id;
  }
}
