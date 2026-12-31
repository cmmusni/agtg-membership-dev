import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { MINISTRY_MENU_NAME, MinistryAdminGuard } from './ministryAdmin.guard';

describe('MinistryAdminGuard', () => {
  const activate = (user: unknown) =>
    new MinistryAdminGuard().canActivate({
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    } as ExecutionContext);

  it.each([
    ['owner', { isOwner: true }],
    [
      'ministry admin',
      { userMenuAccess: [{ name: MINISTRY_MENU_NAME, isAdmin: true }] },
    ],
  ])('allows %s', (_, user) => {
    expect(activate(user)).toBe(true);
  });

  it.each([
    ['user without access', {}],
    [
      'view-only ministry user',
      { userMenuAccess: [{ name: MINISTRY_MENU_NAME, isAdmin: false }] },
    ],
    [
      'admin of another menu',
      { userMenuAccess: [{ name: 'Members', isAdmin: true }] },
    ],
  ])('rejects %s', (_, user) => {
    expect(() => activate(user)).toThrow(ForbiddenException);
  });
});
