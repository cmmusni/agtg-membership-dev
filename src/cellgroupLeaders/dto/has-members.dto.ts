import { Expose } from 'class-transformer';

export class HasMembersDto {
  @Expose()
  hasMembers: boolean;

  constructor(hasMembers: boolean) {
    this.hasMembers = hasMembers;
  }
}
