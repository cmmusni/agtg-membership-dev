import { InjectDataSource } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';
import { AttendanceSummaryFilterDto, AttendanceSummaryResponseDto } from './dto/attendanceSummary.dto';

export class ReportsService {
  constructor(@InjectDataSource() private dataSource: DataSource) {}

  async attendanceSummary(filterDto?: AttendanceSummaryFilterDto) {
    const year = parseFloat(filterDto?.year) || new Date().getFullYear();
    const areaId = filterDto?.area || null;
    const type = filterDto?.type || null;

    let filter = `WHERE true`;
    let finalFilter = `WHERE true`;
    const arrayFilter  = [];
    arrayFilter.push(year);
    let counterParams = 1;

    if (areaId) {
      filter += ` AND areaId = $${++counterParams}`;
      finalFilter += ` AND members."areaId" = $${++counterParams}`;
      arrayFilter.push(areaId);
      arrayFilter.push(areaId);
    } else {
      filter += ` AND areaId IS NULL`;
      finalFilter += ` AND members."areaId" IS NULL`;
    }
    if (type) {
      filter += ` AND "eventTypeId" = $${++counterParams}`;
      arrayFilter.push(type);
    } else {
      filter += ` AND "eventTypeId" IS NULL`;
    }

    const attendanceSummary = await this.dataSource.query(
      `SELECT members.name, members."areaId", filtered_table.*, area.area 
        FROM members
        LEFT JOIN area ON area.id = members."areaId"
        LEFT JOIN 
        (
          SELECT * FROM
          (
            SELECT
              EXTRACT(year FROM "scheduleDate") AS year,
              members.id as "memberId",
              type,
              "eventTypeId",
              area.id as areaId,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 1) AS jan,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 2) AS feb,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 3) AS mar,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 4) AS apr,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 5) AS may,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 6) AS jun,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 7) AS jul,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 8) AS aug,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 9) AS sep,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 10) AS oct,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 11) AS nov,
              BOOL_OR(EXTRACT(MONTH FROM "scheduleDate") = 12) AS dec
            FROM members
            LEFT JOIN attendance ON members.id = attendance."memberId"
            LEFT JOIN (SELECT * FROM schedule WHERE EXTRACT(YEAR FROM "scheduleDate") = $1) as schedule ON attendance."scheduleId" = schedule.id
            LEFT JOIN event ON schedule."eventId" = event.id
            LEFT JOIN event_type ON event."eventTypeId" = event_type.id
            LEFT JOIN area ON area.id = members."areaId"
            GROUP BY members.id, "eventTypeId", type, areaId, year
          ) as final_table
          ${filter}
        ) as filtered_table
        ON members.id = filtered_table."memberId"
        ${finalFilter}
      ORDER BY name, year DESC`,
    arrayFilter);

    return plainToInstance(AttendanceSummaryResponseDto, attendanceSummary);
  }
}
