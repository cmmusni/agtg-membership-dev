import { Expose } from 'class-transformer';

export class AttendanceSummaryResponseDto {
  @Expose()
  year: string;

  @Expose()
  memberId: string;

  @Expose()
  name: string;

  @Expose()
  type: string;

  @Expose()
  event_name: string;

  @Expose()
  area: string;

  @Expose()
  jan: boolean;

  @Expose()
  feb: boolean;

  @Expose()
  mar: boolean;

  @Expose()
  apr: boolean;

  @Expose()
  may: boolean;

  @Expose()
  jun: boolean;

  @Expose()
  jul: boolean;

  @Expose()
  aug: boolean;

  @Expose()
  sep: boolean;

  @Expose()
  oct: boolean;

  @Expose()
  nov: boolean;

  @Expose()
  dec: boolean;
}

export class AttendanceSummaryFilterDto {
  @Expose()
  year: string;

  @Expose()
  area: string;

  @Expose()
  type: string;
}