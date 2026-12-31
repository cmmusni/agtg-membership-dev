import {
  BadRequestException,
  GoneException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { ScheduleLinkDto } from './dto/ministrySchedule.dto';
import {
  MinistryScheduleLink,
  ScheduleLinkType,
} from './entities/ministryScheduleLink.entity';

const PH_UTC_OFFSET_MS = 8 * 60 * 60 * 1000;

const today = () =>
  new Date(Date.now() + PH_UTC_OFFSET_MS).toISOString().slice(0, 10);
const currentMonth = () => today().slice(0, 7);

/** Sundays in a YYYY-MM month that have not passed. */
export const upcomingSundays = (month: string) => {
  const day = new Date(`${month}-01T00:00:00Z`);
  const sundays: string[] = [];
  while (day.toISOString().startsWith(month)) {
    if (day.getUTCDay() === 0) sundays.push(day.toISOString().slice(0, 10));
    day.setUTCDate(day.getUTCDate() + 1);
  }
  return sundays.filter((date) => date >= today());
};

export const monthRange = (month: string) => {
  const [year, monthNumber] = month.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${lastDay}` };
};

/** Monthly public links that work without logging in. */
@Injectable()
export class MinistryScheduleLinkService {
  constructor(
    @InjectRepository(MinistryScheduleLink)
    private readonly repository: Repository<MinistryScheduleLink>,
  ) {}

  findAll() {
    return this.repository.find({
      order: { month: 'DESC', created_date: 'DESC' },
    });
  }

  create({ month, type }: ScheduleLinkDto) {
    if (month < currentMonth()) {
      throw new BadRequestException('month must not be in the past');
    }
    return this.repository.save(
      this.repository.create({
        month,
        type: type ?? ScheduleLinkType.ASSIGNMENT,
        token: randomBytes(16).toString('base64url'),
      }),
    );
  }

  async setActive(id: string, isActive: boolean) {
    const link = await this.repository.findOne({ where: { id } });
    if (!link) throw new NotFoundException('Link not found');
    link.is_active = isActive;
    return this.repository.save(link);
  }

  /** Returns the link if it is open, and accepts every one of `dates`. */
  async getUsable(token: string, type: ScheduleLinkType, dates: string[] = []) {
    const link = await this.repository.findOne({ where: { token, type } });
    if (!link) throw new NotFoundException('Link not found');
    if (!link.is_active || link.month < currentMonth()) {
      throw new GoneException('This link is no longer active.');
    }
    const allowed = upcomingSundays(link.month);
    if (dates.some((date) => !allowed.includes(date))) {
      throw new BadRequestException(
        `This link is only for upcoming Sundays in ${link.month}.`,
      );
    }
    return link;
  }
}
