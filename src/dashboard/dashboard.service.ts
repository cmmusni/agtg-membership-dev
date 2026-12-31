import { InjectDataSource } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';
import { MemberCountResponseDto } from './dto/memberCount.dto';
import { AreaCount, AreaCountListDto } from './dto/memberAreaCount.dto';
import {
  AttendanceCount,
  AttendanceCountResponseDto,
  BreakdownCount,
} from './dto/attendanceCount.dto';

export class DashboardService {
  constructor(@InjectDataSource() private dataSource: DataSource) {}

  async membersCount() {
    const count = await this.dataSource.query(
      'Select count(*) as xcount FROM members where members.member_type = \'internal\'',
    );

    const nonMemberCount = await this.dataSource.query(
      'Select count(*) as xcount FROM members where members.member_type = \'external\'',
    );

    const active = await this.dataSource.query(
      `SELECT count(*) as xcount FROM (
            SELECT * FROM members LEFT JOIN (
	            SELECT count(*) as xcount, "memberId" from (
		            SELECT "memberId", created_date FROM attendance 
			            WHERE created_date >= current_date - INTERVAL '3 MONTH' 
			            ORDER BY created_date DESC
              ) as attdce GROUP BY "memberId"
            ) as filteredAttendance ON members.id = filteredAttendance."memberId"
    ) filteredMember where xcount IS NOT NULL`,
    );

    const inactive = await this.dataSource.query(
      `SELECT count(*) as xcount FROM (
              SELECT * FROM members LEFT JOIN (
                  SELECT count(*) as xcount, "memberId" from (
                  SELECT "memberId", created_date FROM attendance 
                      WHERE created_date >= current_date - INTERVAL '3 MONTH' 
                      ORDER BY created_date DESC
                  ) as attdce GROUP BY "memberId"
              ) as filteredAttendance ON members.id = filteredAttendance."memberId"
        ) filteredMember where xcount IS NULL`,
    );

    const firstTimer = await this.dataSource.query(
      `Select count(*) as xcount FROM members WHERE "areaId" IS NULL AND members.member_type = \'internal\'`,
    );

    return plainToInstance(MemberCountResponseDto, {
      totalMember: count[0].xcount,
      totalNonMember: nonMemberCount[0].xcount,
      activeMember: active[0].xcount,
      inactiveMember: inactive[0].xcount,
      firstTimer: firstTimer[0].xcount,
    });
  }

  async membersCountPerArea() {
    const count = await this.dataSource.query(
      `SELECT * FROM (Select count(*) as "totalMember", COALESCE("members"."areaId", '00000000-0000-0000-0000-000000000000'::uuid) as "areaId" from members where members.member_type = \'internal\' group by "members"."areaId") as memberCount Left join area on "areaId" = "area"."id"

      Left join

      (Select count(*) as "totalNonMember", COALESCE("members"."areaId", '00000000-0000-0000-0000-000000000000'::uuid) as "areaId"  from members where members.member_type = \'external\' group by "members"."areaId") as nonMemberCount on memberCount."areaId" = nonMemberCount."areaId"

      Left join

      (SELECT active, COALESCE(area.id, '00000000-0000-0000-0000-000000000000'::uuid) as id FROM (
        SELECT count(*) as active, activeMember."areaId" FROM (
          SELECT * FROM (
                  SELECT * FROM members LEFT JOIN (
                    SELECT count(*) as xcount, "memberId" from (
                    SELECT "memberId", created_date FROM attendance 
                      WHERE created_date >= current_date - INTERVAL '3 MONTH' 
                      ORDER BY created_date DESC
              ) as attdce GROUP BY "memberId"
            ) as filteredAttendance ON members.id = filteredAttendance."memberId"
          ) as filteredMember WHERE xcount IS NOT NULL AND created_date <= current_date - INTERVAL '1 MONTH'
        ) as activeMember GROUP By activeMember."areaId"
      ) as areaGroup 
      Left join area ON areaGroup."areaId" = area.id) as activeMemberCount ON memberCount."areaId" = activeMemberCount."id" order by area asc`,
    );

    return plainToInstance(AreaCountListDto, {
      areaList: plainToInstance(AreaCount, count),
    });
  }

  async attendanceCount(year?: number) {

    const yearValue: any = year ? year : new Date().getFullYear();

    const totalCountPerSchedule = await this.dataSource.query(
      `Select total, "scheduleDate", type from (
        select count(*) as total, "scheduleDate", "eventTypeId" from  (
          select count(*) as xcount, "memberId", "scheduleDate", "eventTypeId", string_agg( "event_name", ', ' ) AS event_id_list from schedule 
            left join attendance ON schedule.id = attendance."scheduleId" 
            left join "event" ON "event".id = schedule."eventId"
            left join members ON attendance."memberId" = members.id
            where members.is_archived = false
            AND EXTRACT(YEAR FROM "scheduleDate") = $1
            group by "eventTypeId","scheduleDate", "memberId" order by "memberId"
          ) as uniqueMemberCount 
          group by "eventTypeId","scheduleDate"
      ) as totalCount left join event_type ON "eventTypeId" =  event_type.id ORDER BY "scheduleDate" desc`,
    [yearValue]);

    const breakdown = await this.dataSource.query(
      `SELECT count,"scheduleDate",event_id_list, type FROM (
          SELECT count(*) as count,"scheduleDate",event_id_list, "eventTypeId" FROM (
            select count(*) as xcount, "memberId", "scheduleDate", "eventTypeId", string_agg( "event_name", ', ' order by "event_name" ) AS event_id_list from schedule 
              left join attendance ON schedule.id = attendance."scheduleId" 
              left join "event" ON "event".id = schedule."eventId"
              left join event_type ON "eventTypeId" =  event_type.id
              left join members ON attendance."memberId" = members.id
              where members.is_archived = false
            AND EXTRACT(YEAR FROM "scheduleDate") = $1
            group by "eventTypeId","scheduleDate", "memberId" order by "memberId"
          ) as breakdown GROUP BY "eventTypeId","scheduleDate",event_id_list
        ) as detailList left join event_type ON "eventTypeId" =  event_type.id `,
    [yearValue]);
    return plainToInstance(AttendanceCountResponseDto, {
      attendanceCount: plainToInstance(AttendanceCount, totalCountPerSchedule),
      breakdown: plainToInstance(BreakdownCount, breakdown),
    });
  }
}
