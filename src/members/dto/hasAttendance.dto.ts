import { Expose } from 'class-transformer';

export class HasAttendanceDto {
  @Expose()
  hasAttendance: boolean;

  constructor(hasAttendance: boolean) {
    this.hasAttendance = hasAttendance;
  }
}
