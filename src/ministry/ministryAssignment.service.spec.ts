import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Members } from '../members/entities/member.entity';
import { MinistryAssignmentService } from './ministryAssignment.service';

describe('MinistryAssignmentService', () => {
  const date = '2027-01-03';
  const preacher = {
    id: 'preacher',
    name: 'Preacher',
    allow_other_ministries: false,
  };
  const prayer = {
    id: 'prayer',
    name: 'Opening Prayer',
    allow_other_ministries: true,
  };
  const worship = {
    id: 'worship',
    name: 'Worship Team',
    allow_other_ministries: true,
  };
  const morning = { id: 'morning', event_name: 'Morning Service' };
  const evening = { id: 'evening', event_name: 'Evening Service' };
  const alex = { id: 'alex', name: 'Alex', nickname: 'Al' };
  const bea = { id: 'bea', name: 'Bea', nickname: 'B' };

  let sameDay: {
    id: string;
    member: object;
    ministry: object;
    event: object;
  }[];
  let activeMember: object | null;
  let isUnavailable = false;

  const manager = {
    transaction: (run) => run(manager),
    create: (_, value) => value,
    save: jest.fn(async (item) => ({ id: 'new', ...item })),
    find: async (_, { where }) =>
      sameDay.filter(({ member }) => (member as any).id === where.member.id),
    findOne: async (entity, { where }) =>
      entity !== Members ? null : where.id === bea.id ? bea : activeMember,
  };
  const service = new MinistryAssignmentService(
    { manager, find: async () => sameDay } as any,
    { find: async () => [alex, bea] } as any,
    {
      findById: async (id) =>
        [preacher, prayer, worship].find((item) => item.id === id),
    } as any,
    {
      findById: async (id) =>
        [morning, evening].find((item) => item.id === id) ?? null,
    } as any,
    {
      isUnavailable: async () => isUnavailable,
      findKeys: async () => new Set(isUnavailable ? [`alex|${date}`] : []),
    } as any,
  );
  const assigned = (ministry: object) => ({
    id: 'existing',
    member: alex,
    ministry,
    event: morning,
  });
  const assign = (ministry: { id: string }, event = morning) =>
    service.create(
      { ministry: ministry.id, member: alex.id, event: event.id, date },
      { name: 'admin' },
    );

  beforeEach(() => {
    sameDay = [];
    activeMember = alex;
    isUnavailable = false;
    manager.save.mockClear();
  });

  it('allows a second ministry when both allow it', async () => {
    sameDay = [assigned(prayer)];
    await expect(assign(worship)).resolves.toMatchObject({ id: 'new' });
  });

  it.each([
    ['the existing ministry is exclusive', preacher, worship],
    ['the new ministry is exclusive', worship, preacher],
  ])('rejects a second ministry when %s', async (_, existing, target) => {
    sameDay = [assigned(existing)];
    for (const event of [morning, evening]) {
      await expect(assign(target, event)).rejects.toThrow(
        /Preacher does not allow serving in other ministries/,
      );
    }
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('allows an exclusive ministry again at another service', async () => {
    sameDay = [assigned(preacher)];
    await expect(assign(preacher, evening)).resolves.toMatchObject({
      event: { id: 'evening', eventName: 'Evening Service' },
    });
  });

  it('rejects the whole batch when one member is unavailable', async () => {
    sameDay = [assigned(preacher)];
    await expect(
      service.createMany(
        worship.id,
        [{ event: morning.id, date, members: [bea.id, alex.id] }],
        { name: 'admin' },
      ),
    ).rejects.toThrow(/^Alex is already assigned/);
  });

  it('rejects a member who blocked the date', async () => {
    isUnavailable = true;
    await expect(assign(worship)).rejects.toThrow(
      'Alex is not available on 2027-01-03.',
    );
    const [first, second] = await service.findAssignableMembers({ date });
    expect(first).toMatchObject({ canAssign: false, isUnavailable: true });
    expect(second).toMatchObject({ canAssign: true, isUnavailable: false });
  });

  it('rejects an unknown event', async () => {
    await expect(
      assign(worship, { id: 'missing', event_name: '' }),
    ).rejects.toThrow('Event not found');
  });

  it('rejects the same ministry twice at the same service', async () => {
    sameDay = [assigned(worship)];
    await expect(assign(worship)).rejects.toThrow(
      'Alex is already assigned to Worship Team (Morning Service) on 2027-01-03.',
    );
  });

  it('rejects members that cannot be assigned', async () => {
    activeMember = null;
    await expect(assign(worship)).rejects.toThrow(NotFoundException);
  });

  it('rejects an inverted date range', async () => {
    await expect(
      service.findAll({ from: '2027-02-01', to: '2027-01-01' }),
    ).rejects.toThrow(BadRequestException);
  });

  it.each([
    ['no ministry given', undefined, undefined, true],
    ['another ministry that allows it', worship.id, morning.id, true],
    ['an exclusive ministry', preacher.id, evening.id, false],
    ['the ministry already held', prayer.id, morning.id, false],
    ['the same ministry elsewhere', prayer.id, evening.id, true],
  ])('tags canAssign for %s', async (_, ministry, event, canAssign) => {
    sameDay = [assigned(prayer)];
    const [first, second] = await service.findAssignableMembers({
      date,
      ministry,
      event,
    });
    expect(first).toMatchObject({ id: 'alex', isAssigned: true, canAssign });
    expect(first.assignments).toHaveLength(1);
    expect(second).toMatchObject({
      id: 'bea',
      isAssigned: false,
      canAssign: true,
      assignments: [],
    });
  });
});
