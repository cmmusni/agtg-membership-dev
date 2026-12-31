import { Expose } from 'class-transformer';


export class AttendanceCount {
  @Expose()
  total: string;

  @Expose()
  scheduleDate: string;

  @Expose()
  type: string;
}

export class BreakdownCount {
  @Expose()
  count: string;

  @Expose()
  scheduleDate: string;

  @Expose()
  event_id_list: string;

  @Expose()
  type: string;
}

export class AttendanceCountResponseDto {
  @Expose()
  attendanceCount: AttendanceCount[];

  @Expose()
  breakdown: BreakdownCount[];
}
