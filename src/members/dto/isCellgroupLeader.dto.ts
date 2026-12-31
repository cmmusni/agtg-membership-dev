import { Expose } from 'class-transformer';

export class IsCellgroupLeaderDto {
  @Expose()
  isCellgroupLeader: boolean;

  constructor(isCellgroupLeader: boolean) {
    this.isCellgroupLeader = isCellgroupLeader;
  }
}
