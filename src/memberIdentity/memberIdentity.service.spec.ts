import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MemberIdentityService } from './memberIdentity.service';

describe('MemberIdentityService', () => {
  const member = { id: 'alex', name: 'Alex', email: ' Alex@Gmail.com ' } as any;
  const jwt = new JwtService({});
  const JWT_SECRET = 'app-secret';
  let stored: { google_sub: string } | null;

  const query = {
    insert: () => query,
    values: ({ google_sub }) => ({
      orIgnore: () => ({
        execute: async () => (stored = stored ?? { google_sub }),
      }),
    }),
  };
  const google = { clientId: 'client', verify: jest.fn() };
  const service = new MemberIdentityService(
    { findOne: async () => stored, createQueryBuilder: () => query } as any,
    google as any,
    jwt,
    { get: () => JWT_SECRET } as any,
  );
  const signInAs = (sub: string, email: string) => {
    google.verify.mockResolvedValue({ sub, email });
    return service.verify(member, 'credential');
  };

  beforeEach(() => {
    stored = null;
  });

  it('leaves unsecured names open to everyone', async () => {
    await expect(service.assertCanActAs('alex')).resolves.toBe(false);
  });

  it('secures a name when the email matches, ignoring case', async () => {
    const { session } = await signInAs('g-1', 'alex@gmail.com');
    await expect(service.assertCanActAs('alex', session)).resolves.toBe(true);
    await expect(service.assertCanActAs('alex')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('refuses a Google account with another email', async () => {
    await expect(signInAs('g-2', 'other@gmail.com')).rejects.toThrow(
      ForbiddenException,
    );
    expect(stored).toBeNull();
  });

  it.each([null, '', '  '])(
    'refuses when the saved email is %p',
    async (email) => {
      google.verify.mockResolvedValue({ sub: 'g-1', email: '' });
      await expect(
        service.verify({ ...member, email }, 'credential'),
      ).rejects.toThrow(ForbiddenException);
    },
  );

  it('refuses a different account once secured, even if the email matches', async () => {
    stored = { google_sub: 'g-1' };
    await expect(signInAs('g-2', 'alex@gmail.com')).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('rejects sessions of another member or of an unlinked account', async () => {
    const { session } = await signInAs('g-1', 'alex@gmail.com');
    await expect(service.assertCanActAs('bea', session)).rejects.toThrow(
      UnauthorizedException,
    );
    stored = { google_sub: 'g-9' };
    await expect(service.assertCanActAs('alex', session)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('never signs sessions the admin login would accept', async () => {
    const { session } = await signInAs('g-1', 'alex@gmail.com');
    expect(() => jwt.verify(session, { secret: JWT_SECRET })).toThrow();
    const adminToken = jwt.sign(
      { sub: 'alex', google: 'g-1' },
      { secret: JWT_SECRET },
    );
    await expect(service.assertCanActAs('alex', adminToken)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
