import { NotFoundException } from '@nestjs/common';
import { EntityManager, FindOptionsWhere } from 'typeorm';
import { Members, MemberType } from '../members/entities/member.entity';

export const ASSIGNABLE = {
  is_archived: false,
  member_type: MemberType.INTERNAL,
};

/**
 * Locking the member makes simultaneous requests for the same person wait
 * their turn, so each one sees the assignments and blocked dates made before
 * it. This weaker lock still lets others reference them as the leader.
 */
export const lockMember = async (
  manager: EntityManager,
  where: FindOptionsWhere<Members>,
) => {
  const member = await manager.findOne(Members, {
    where,
    lock: { mode: 'for_no_key_update' },
  });
  if (!member) throw new NotFoundException('Active member not found');
  return member;
};
