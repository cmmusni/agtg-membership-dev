import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  ValidateNested,
} from 'class-validator';
import { CellgroupLeader } from '../../cellgroupLeaders/entities/cellgroup-leader.entity';
import { IsDateOnly } from '../../shared/decorators/isDateOnly';
import { ScheduleLinkType } from '../entities/ministryScheduleLink.entity';
import { EventSummaryDto, MinistrySummaryDto } from './ministryResponse.dto';

const UUID_EXAMPLE = '0bca1998-c57b-4dac-a35d-11a20217f084';

export class ScheduleLinkDto {
  @ApiProperty({ example: '2027-01' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'month must be in YYYY-MM format',
  })
  month: string;

  @ApiPropertyOptional({
    enum: ScheduleLinkType,
    default: ScheduleLinkType.ASSIGNMENT,
  })
  @IsOptional()
  @IsEnum(ScheduleLinkType)
  type?: ScheduleLinkType;
}

export class UpdateScheduleLinkDto {
  @ApiProperty({ example: false })
  @IsBoolean()
  isActive: boolean;
}

export class ScheduleMemberFilterDto {
  @ApiProperty({ example: UUID_EXAMPLE })
  @IsUUID()
  ministry: string;

  @ApiProperty({ example: UUID_EXAMPLE })
  @IsUUID()
  event: string;

  @ApiProperty({ example: '2027-01-03' })
  @IsDateOnly()
  date: string;

  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @IsString()
  name?: string;
}

export class ScheduleSlotDto {
  @ApiProperty({ example: UUID_EXAMPLE })
  @IsUUID()
  event: string;

  @ApiProperty({ example: '2027-01-03' })
  @IsDateOnly()
  date: string;

  @ApiProperty({ example: [UUID_EXAMPLE], isArray: true, type: String })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(100)
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  members: string[];
}

export class ScheduleAssignmentDto {
  @ApiProperty({
    example: UUID_EXAMPLE,
    description: 'Cellgroup leader making the assignment',
  })
  @IsUUID()
  leader: string;

  @ApiProperty({ example: UUID_EXAMPLE })
  @IsUUID()
  ministry: string;

  @ApiProperty({
    type: [ScheduleSlotDto],
    description: 'Members per Sunday and service',
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => ScheduleSlotDto)
  slots: ScheduleSlotDto[];
}

export class ScheduleMinistryFilterDto {
  @ApiPropertyOptional({
    example: UUID_EXAMPLE,
    description: 'Omit to get every ministry',
  })
  @IsOptional()
  @IsUUID()
  ministry?: string;
}

export class ScheduleLeaderDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty({ description: 'Requires Google sign-in' })
  @Expose()
  isSecured: boolean;

  constructor(leader: CellgroupLeader, isSecured: boolean) {
    this.id = leader?.id;
    this.name = leader?.cg_leader?.name;
    this.isSecured = isSecured;
  }
}

export class ScheduleFormDto {
  @ApiProperty({ example: '2027-01' })
  @Expose()
  month: string;

  @ApiProperty({
    example: ['2027-01-03', '2027-01-10'],
    description: 'Sundays in the month that have not passed',
  })
  @Expose()
  dates: string[];

  @ApiProperty({ nullable: true, description: 'Null when not set up' })
  @Expose()
  googleClientId: string | null;

  @ApiProperty({ type: [ScheduleLeaderDto] })
  @Expose()
  leaders: ScheduleLeaderDto[];

  @ApiProperty({ type: [MinistrySummaryDto] })
  @Expose()
  ministries: MinistrySummaryDto[];

  @ApiProperty({ type: [EventSummaryDto] })
  @Expose()
  events: EventSummaryDto[];

  constructor(data: ScheduleFormDto) {
    Object.assign(this, data);
  }
}
