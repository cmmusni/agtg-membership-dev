import {
  BadRequestException,
  GoneException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { MinistryScheduleService } from './ministrySchedule.service';
import { MinistryScheduleLinkService } from './ministryScheduleLink.service';

describe('MinistryScheduleService', () => {
  const leader = { id: 'leader', cg_leader: { id: 'alex', name: 'Alex' } };
  const dto = {
    leader: leader.id,
    ministry: 'ministry',
    slots: [{ event: 'event', date: '2027-01-03', members: ['bea'] }],
  };
  const link = { month: '2027-01', is_active: true };

  const links = { findOne: jest.fn(), save: jest.fn(), create: (v) => v };
  const leaders = { findOne: jest.fn() };
  const assignments = { createMany: jest.fn() };
  const identities = { assertCanActAs: jest.fn() };
  const service = new MinistryScheduleService(
    new MinistryScheduleLinkService(links as any),
    leaders as any,
    {} as any,
    {} as any,
    assignments as any,
    identities as any,
    {} as any,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    // 1 January 2027, 00:30 in the Philippines (still December in UTC).
    jest.useFakeTimers({ now: new Date('2026-12-31T16:30:00Z') });
    links.findOne.mockResolvedValue(link);
    leaders.findOne.mockResolvedValue(leader);
    identities.assertCanActAs.mockResolvedValue(false);
  });
  afterEach(() => jest.useRealTimers());

  it('records the selected leader', async () => {
    await service.assign('token', dto);
    expect(assignments.createMany).toHaveBeenCalledWith('ministry', dto.slots, {
      name: 'Alex',
      member: leader.cg_leader,
      isVerified: false,
    });
  });

  it.each([
    ['unknown link', null, NotFoundException],
    ['link turned off', { ...link, is_active: false }, GoneException],
    ['past month', { ...link, month: '2026-12' }, GoneException],
    [
      'date outside the month',
      { ...link, month: '2027-02' },
      BadRequestException,
    ],
  ])('rejects %s', async (_, found, error) => {
    links.findOne.mockResolvedValue(found);
    await expect(service.assign('token', dto)).rejects.toThrow(error);
    expect(assignments.createMany).not.toHaveBeenCalled();
  });

  it.each([
    ['a weekday', '2027-01-04'],
    ['a Sunday that has passed', '2027-01-03'],
  ])('rejects %s', async (_, date) => {
    jest.setSystemTime(new Date('2027-01-05T00:00:00Z'));
    await expect(
      service.assign('token', { ...dto, slots: [{ ...dto.slots[0], date }] }),
    ).rejects.toThrow(BadRequestException);
  });

  it('does not assign when the name is secured by someone else', async () => {
    identities.assertCanActAs.mockRejectedValue(new UnauthorizedException());
    await expect(service.assign('token', dto, 'session')).rejects.toThrow(
      UnauthorizedException,
    );
    expect(identities.assertCanActAs).toHaveBeenCalledWith('alex', 'session');
    expect(assignments.createMany).not.toHaveBeenCalled();
  });

  it('rejects someone who is not an active cellgroup leader', async () => {
    leaders.findOne.mockResolvedValue(null);
    await expect(service.assign('token', dto)).rejects.toThrow(
      NotFoundException,
    );
  });
});
