import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, EntityManager, In, IsNull, Repository } from 'typeorm';
import { ASSIGNABLE, lockMember } from './assignableMember';
import {
  BlockDatesDto,
  BlockedDateDto,
  BlockedDateInputDto,
  MemberDatesDto,
  PublicUnavailabilityDto,
  UnavailabilityDto,
  UnavailabilityRangeDto,
} from './dto/memberAvailability.dto';
import { DeletedResponseDto } from './dto/ministryResponse.dto';
import { MemberUnavailability } from './entities/memberUnavailability.entity';
import { MinistryAssignment } from './entities/ministryAssignment.entity';

export const unavailabilityKey = (memberId: string, date: string) =>
  `${memberId}|${date}`;

@Injectable()
export class MemberAvailabilityService {
  constructor(
    @InjectRepository(MemberUnavailability)
    private readonly repository: Repository<MemberUnavailability>,
  ) {}

  async findAll({ from, to }: UnavailabilityRangeDto) {
    if (from > to) {
      throw new BadRequestException('from must not be later than to');
    }
    const items = await this.repository.find({
      where: { unavailable_date: Between(from, to) },
      relations: ['member'],
      order: { unavailable_date: 'ASC', member: { name: 'ASC' } },
    });
    return items.map((item) => new UnavailabilityDto(item));
  }

  async findAllPublic(range: UnavailabilityRangeDto) {
    const items = await this.findAll(range);
    return items.map((item) => new PublicUnavailabilityDto(item));
  }

  /** Blocked member and date pairs, as `unavailabilityKey` values. */
  async findKeys(from: string, to: string): Promise<Set<string>> {
    const items = await this.repository.find({
      where: { unavailable_date: Between(from, to) },
      relations: ['member'],
    });
    return new Set(
      items.map((item) =>
        unavailabilityKey(item.member.id, item.unavailable_date),
      ),
    );
  }

  isUnavailable(manager: EntityManager, memberId: string, date: string) {
    return manager.exists(MemberUnavailability, {
      where: { member: { id: memberId }, unavailable_date: date },
    });
  }

  /** Blocks dates on behalf of a member. */
  async block(
    { member: memberId, dates, reason }: BlockDatesDto,
    username: string,
  ) {
    await this.repository.manager.transaction(async (manager) => {
      await lockMember(manager, { id: memberId, ...ASSIGNABLE });
      await manager
        .createQueryBuilder()
        .insert()
        .into(MemberUnavailability)
        .values(
          dates.map((date) => ({
            member: { id: memberId },
            unavailable_date: date,
            reason,
            created_by: username,
          })),
        )
        .orIgnore()
        .execute();
      // Fills in older dates, without replacing a reason someone gave.
      await manager.update(
        MemberUnavailability,
        {
          member: { id: memberId },
          unavailable_date: In(dates),
          reason: IsNull(),
        },
        { reason },
      );
    });
    const items = await this.repository.find({
      where: { member: { id: memberId }, unavailable_date: In(dates) },
      relations: ['member'],
      order: { unavailable_date: 'ASC' },
    });
    return items.map((item) => new UnavailabilityDto(item));
  }

  async remove(id: string) {
    const { affected } = await this.repository.delete({ id });
    if (!affected) throw new NotFoundException('Blocked date not found');
    return new DeletedResponseDto(id);
  }

  findMemberDates(memberId: string, within: string[], isVerified: boolean) {
    return this.getMemberDates(
      this.repository.manager,
      memberId,
      within,
      isVerified,
    );
  }

  /** Makes `dates` the only blocked dates among `within`. */
  async setMemberDates(
    memberId: string,
    within: string[],
    dates: BlockedDateInputDto[],
    isVerified: boolean,
  ) {
    return this.repository.manager.transaction(async (manager) => {
      const member = await lockMember(manager, { id: memberId, ...ASSIGNABLE });
      const current = await manager.find(MemberUnavailability, {
        where: { member: { id: memberId }, unavailable_date: In(within) },
      });
      const reopened = current.filter(
        (item) => !dates.some(({ date }) => date === item.unavailable_date),
      );
      await manager.remove(reopened);

      for (const { date, reason } of dates) {
        const existing = current.find((item) => item.unavailable_date === date);
        if (!reason && !existing?.reason) {
          throw new BadRequestException(`Please give a reason for ${date}.`);
        }
        if (reason && reason !== existing?.reason) {
          await manager.save(MemberUnavailability, {
            ...existing,
            member: { id: memberId },
            unavailable_date: date,
            reason,
            created_by: member.name,
            is_verified: isVerified,
          });
        }
      }
      return this.getMemberDates(manager, memberId, within, isVerified);
    });
  }

  private async getMemberDates(
    manager: EntityManager,
    memberId: string,
    within: string[],
    canSeeReasons: boolean,
  ) {
    const blocked = await manager.find(MemberUnavailability, {
      where: { member: { id: memberId }, unavailable_date: In(within) },
      order: { unavailable_date: 'ASC' },
    });
    const dates = blocked.map((item) => item.unavailable_date);
    const assignments = await manager.find(MinistryAssignment, {
      where: { member: { id: memberId }, assignment_date: In(dates) },
      order: { assignment_date: 'ASC' },
    });
    return new MemberDatesDto(
      blocked.map((item) => new BlockedDateDto(item, canSeeReasons)),
      [...new Set(assignments.map((item) => item.assignment_date))],
    );
  }
}
