import { Expose } from 'class-transformer';

export class AreaCount {
  @Expose()
  totalMember: string;

  @Expose()
  totalNonMember: string;

  @Expose()
  area: string;

  @Expose()
  active: string;
}

export class AreaCountListDto {
  @Expose()
  areaList: AreaCount[];
}
