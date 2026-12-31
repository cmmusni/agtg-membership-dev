import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, EntityManager, ILike, Not, Repository } from 'typeorm';
import { Event } from '../events/entities/event.entity';
import { EventService } from '../events/event.service';
import { Members } from '../members/entities/member.entity';
import { ASSIGNABLE, lockMember } from './assignableMember';
import {
  FilterAssignableMemberDto,
  FilterMinistryAssignmentDto,
  MinistryAssignmentDto,
  UpdateMinistryAssignmentDto,
} from './dto/ministryAssignment.dto';
import {
  AssignableMemberDto,
  DeletedResponseDto,
  MinistryAssignmentResponseDto,
} from './dto/ministryResponse.dto';
import { MinistryAssignment } from './entities/ministryAssignment.entity';
import {
  MemberAvailabilityService,
  unavailabilityKey,
} from './memberAvailability.service';
import { MinistryService } from './ministry.service';

/**
 * Finds the assignment that stops a member from also taking `target` that day.
 * Different ministries must all allow sharing, even across events. The same
 * ministry may be repeated, but only at a different event.
 */
const findBlocking = (
  sameDay: MinistryAssignment[],
  target: Partial<Pick<MinistryAssignment, 'ministry' | 'event'>>,
) =>
  sameDay.find(({ ministry, event }) =>
    ministry.id === target.ministry?.id
      ? event.id === target.event?.id
      : !ministry.allow_other_ministries ||
        target.ministry?.allow_other_ministries === false,
  );

export interface Assigner {
  name: string;
  member?: Members;
  isVerified?: boolean;
}

export interface AssignmentSlot {
  event: string;
  date: string;
  members: string[];
}

@Injectable()
export class MinistryAssignmentService {
  constructor(
    @InjectRepository(MinistryAssignment)
    private readonly repository: Repository<MinistryAssignment>,
    @InjectRepository(Members)
    private readonly membersRepository: Repository<Members>,
    private readonly ministryService: MinistryService,
    private readonly eventService: EventService,
    private readonly availabilityService: MemberAvailabilityService,
  ) {}

  async findAll({
    from,
    to,
    ministry,
    member,
    event,
  }: FilterMinistryAssignmentDto) {
    if (from > to) {
      throw new BadRequestException('from must not be later than to');
    }
    const assignments = await this.repository.find({
      where: {
        assignment_date: Between(from, to),
        ...(ministry && { ministry: { id: ministry } }),
        ...(member && { member: { id: member } }),
        ...(event && { event: { id: event } }),
      },
      relations: ['ministry', 'member', 'event'],
      order: {
        assignment_date: 'ASC',
        event: { event_name: 'ASC' },
        ministry: { sort_order: 'ASC', name: 'ASC' },
        member: { name: 'ASC' },
      },
    });
    return assignments.map((item) => new MinistryAssignmentResponseDto(item));
  }

  /** Also flags members who blocked the date after being assigned. */
  async findAllForAdmin(filter: FilterMinistryAssignmentDto) {
    const [assignments, unavailable] = await Promise.all([
      this.findAll(filter),
      this.availabilityService.findKeys(filter.from, filter.to),
    ]);
    assignments.forEach((item) => {
      item.isMemberUnavailable = unavailable.has(
        unavailabilityKey(item.member.id, item.date),
      );
    });
    return assignments;
  }

  async findAssignableMembers({
    date,
    name,
    ministry,
    event,
  }: FilterAssignableMemberDto) {
    const target = await this.findTarget({ ministry, event });
    const [members, assignments, unavailable] = await Promise.all([
      this.membersRepository.find({
        select: ['id', 'name', 'nickname'],
        where: { ...ASSIGNABLE, ...(name && { name: ILike(`%${name}%`) }) },
        order: { name: 'ASC' },
      }),
      this.repository.find({
        where: { assignment_date: date },
        relations: ['ministry', 'member', 'event'],
        order: {
          event: { event_name: 'ASC' },
          ministry: { sort_order: 'ASC', name: 'ASC' },
        },
      }),
      this.availabilityService.findKeys(date, date),
    ]);
    const byMember = new Map<string, MinistryAssignment[]>();
    assignments.forEach((item) => {
      const sameDay = byMember.get(item.member.id) ?? [];
      byMember.set(item.member.id, [...sameDay, item]);
    });
    return members.map((member) => {
      const sameDay = byMember.get(member.id) ?? [];
      const isUnavailable = unavailable.has(unavailabilityKey(member.id, date));
      return new AssignableMemberDto(
        member,
        sameDay,
        !isUnavailable && !findBlocking(sameDay, target),
        isUnavailable,
      );
    });
  }

  async findById(id: string) {
    return new MinistryAssignmentResponseDto(await this.getAssignment(id));
  }

  async create(
    { ministry, member, event, date }: MinistryAssignmentDto,
    assigner: Assigner,
  ) {
    const [assignment] = await this.createMany(
      ministry,
      [{ event, date, members: [member] }],
      assigner,
    );
    return assignment;
  }

  /** Saves every slot, or nothing if any member is unavailable. */
  async createMany(
    ministryId: string,
    slots: AssignmentSlot[],
    assigner: Assigner,
  ) {
    const { ministry } = await this.findTarget({ ministry: ministryId });
    const events = new Map<string, Event>();
    for (const id of new Set(slots.map((slot) => slot.event))) {
      events.set(id, (await this.findTarget({ event: id })).event);
    }

    return this.repository.manager.transaction(async (manager) => {
      // A fixed order keeps overlapping requests from deadlocking.
      const members = new Map<string, Members>();
      const memberIds = new Set(slots.flatMap((slot) => slot.members));
      for (const id of [...memberIds].sort()) {
        members.set(id, await lockMember(manager, { id, ...ASSIGNABLE }));
      }

      const saved: MinistryAssignment[] = [];
      const conflicts: string[] = [];
      for (const slot of slots) {
        for (const id of slot.members) {
          const assignment = manager.create(MinistryAssignment, {
            ministry,
            event: events.get(slot.event),
            member: members.get(id),
            assignment_date: slot.date,
            assigned_by_name: assigner.name,
            assigned_by_member: assigner.member,
            assigned_by_verified: assigner.isVerified ?? false,
          });
          const conflict = await this.findConflict(manager, assignment);
          if (conflict) conflicts.push(conflict);
          else saved.push(await manager.save(assignment));
        }
      }
      // Throwing rolls back everything saved above.
      if (conflicts.length) {
        throw new ConflictException(
          conflicts.length === 1 ? conflicts[0] : conflicts,
        );
      }
      return saved.map((item) => new MinistryAssignmentResponseDto(item));
    });
  }

  async update(id: string, dto: UpdateMinistryAssignmentDto) {
    const target = await this.findTarget(dto);

    return this.repository.manager.transaction(async (manager) => {
      await manager.findOne(MinistryAssignment, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      const assignment = await this.getAssignment(id, manager);
      assignment.member = await lockMember(
        manager,
        dto.member
          ? { id: dto.member, ...ASSIGNABLE }
          : { id: assignment.member.id },
      );
      Object.assign(assignment, target);
      if (dto.date) assignment.assignment_date = dto.date;
      const conflict = await this.findConflict(manager, assignment);
      if (conflict) throw new ConflictException(conflict);
      return new MinistryAssignmentResponseDto(await manager.save(assignment));
    });
  }

  async remove(id: string) {
    const { affected } = await this.repository.delete({ id });
    if (!affected) throw new NotFoundException('Assignment not found');
    return new DeletedResponseDto(id);
  }

  // Returns only what was requested, so it can be merged into an assignment.
  private async findTarget(ids: { ministry?: string; event?: string }) {
    const target: Partial<Pick<MinistryAssignment, 'ministry' | 'event'>> = {};
    if (ids.ministry) {
      target.ministry = await this.ministryService.findById(ids.ministry);
    }
    if (ids.event) {
      target.event = await this.eventService.findById(ids.event);
      if (!target.event) throw new NotFoundException('Event not found');
    }
    return target;
  }

  private async getAssignment(
    id: string,
    manager: EntityManager = this.repository.manager,
  ) {
    const assignment = await manager.findOne(MinistryAssignment, {
      where: { id },
      relations: ['ministry', 'member', 'event'],
    });
    if (!assignment) throw new NotFoundException('Assignment not found');
    return assignment;
  }

  private async findConflict(
    manager: EntityManager,
    assignment: MinistryAssignment,
  ): Promise<string | null> {
    const { id, member, ministry, assignment_date } = assignment;
    const isUnavailable = await this.availabilityService.isUnavailable(
      manager,
      member.id,
      assignment_date,
    );
    if (isUnavailable) {
      return `${member.name} is not available on ${assignment_date}.`;
    }

    const sameDay = await manager.find(MinistryAssignment, {
      where: {
        member: { id: member.id },
        assignment_date,
        ...(id && { id: Not(id) }),
      },
      relations: ['ministry', 'event'],
    });
    const blocking = findBlocking(sameDay, assignment);

    if (!blocking) return null;

    const assigned = `${member.name} is already assigned to ${blocking.ministry.name} (${blocking.event.event_name}) on ${assignment_date}`;
    if (blocking.ministry.id === ministry.id) {
      return `${assigned}.`;
    }
    const exclusive = blocking.ministry.allow_other_ministries
      ? ministry
      : blocking.ministry;
    return `${assigned}, and ${exclusive.name} does not allow serving in other ministries on the same day.`;
  }
}
