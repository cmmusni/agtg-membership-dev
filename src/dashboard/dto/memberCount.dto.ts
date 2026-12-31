import { Expose } from 'class-transformer';

export class MemberCountResponseDto {
  @Expose()
  totalMember: string;

  @Expose()
  totalNonMember: string;

  @Expose()
  activeMember: string;

  @Expose()
  inactiveMember: string;

  @Expose()
  firstTimer: string;
}
