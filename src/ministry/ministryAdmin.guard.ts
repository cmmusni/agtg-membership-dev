import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

export const MINISTRY_MENU_NAME = 'Ministry Management';

/** Allows owners, and users with admin access to the ministry menu. */
@Injectable()
export class MinistryAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest();
    const isAllowed =
      user?.isOwner === true ||
      user?.userMenuAccess?.some(
        ({ name, isAdmin }) => name === MINISTRY_MENU_NAME && isAdmin === true,
      );

    if (!isAllowed) {
      throw new ForbiddenException(
        'You are not allowed to manage ministries or assignments.',
      );
    }
    return true;
  }
}
