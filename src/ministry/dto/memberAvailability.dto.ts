import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { applyDecorators } from '@nestjs/common';
import { Expose, Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Members } from '../../members/entities/member.entity';
import { IsDateOnly } from '../../shared/decorators/isDateOnly';
import { MemberUnavailability } from '../entities/memberUnavailability.entity';
import {
  EventSummaryDto,
  MemberSummaryDto,
  MinistrySummaryDto,
} from './ministryResponse.dto';

const IsReason = () =>
  applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' ? value.trim() : value,
    ),
    IsString({ message: 'Please give a reason.' }),
    IsNotEmpty({ message: 'Please give a reason.' }),
    MaxLength(200, { message: 'The reason can have up to 200 characters.' }),
  );

export class MemberSearchDto {
  @ApiProperty({ example: 'Jo', description: 'At least 2 letters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  name: string;
}

export class BlockedDateInputDto {
  @ApiProperty({ example: '2027-01-03' })
  @IsDateOnly()
  date: string;

  @ApiPropertyOptional({
    example: 'Family trip',
    description: 'May only be left out to keep the reason already saved',
  })
  @IsOptional()
  @IsReason()
  reason?: string;
}

export class SetUnavailableDatesDto {
  @ApiProperty({
    type: [BlockedDateInputDto],
    description: 'Every blocked Sunday; dates left out become available',
  })
  @IsArray()
  @ArrayMaxSize(5)
  @ArrayUnique((item: BlockedDateInputDto) => item?.date)
  @ValidateNested({ each: true })
  @Type(() => BlockedDateInputDto)
  dates: BlockedDateInputDto[];
}

export class BlockDatesDto {
  @ApiProperty({ example: '0bca1998-c57b-4dac-a35d-11a20217f084' })
  @IsUUID()
  member: string;

  @ApiProperty({ example: ['2027-01-03'] })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(60)
  @ArrayUnique()
  @IsDateOnly({ each: true })
  dates: string[];

  @ApiProperty({ example: 'Family trip' })
  @IsReason()
  reason: string;
}

export class UnavailabilityRangeDto {
  @ApiProperty({ example: '2027-01-01' })
  @IsDateOnly()
  from: string;

  @ApiProperty({ example: '2027-01-31' })
  @IsDateOnly()
  to: string;
}

export class UnavailabilityDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty({ example: '2027-01-03' })
  @Expose()
  date: string;

  @ApiProperty()
  @Expose()
  member: MemberSummaryDto;

  @ApiProperty({ description: 'Selected member, or username of the admin' })
  @Expose()
  createdBy: string;

  @ApiProperty({ description: 'Whether the member signed in with Google' })
  @Expose()
  isVerified: boolean;

  @ApiProperty({ nullable: true })
  @Expose()
  reason: string | null;

  constructor(item: MemberUnavailability) {
    this.id = item?.id;
    this.date = item?.unavailable_date;
    this.member = new MemberSummaryDto(item?.member);
    this.createdBy = item?.created_by;
    this.isVerified = item?.is_verified;
    this.reason = item?.reason ?? null;
  }
}

/** For public calendars: leaves out the reason and who entered the date. */
export class PublicUnavailabilityDto {
  @ApiProperty({ example: '2027-01-03' })
  @Expose()
  date: string;

  @ApiProperty()
  @Expose()
  member: MemberSummaryDto;

  constructor({ date, member }: UnavailabilityDto) {
    this.date = date;
    this.member = member;
  }
}

export class AvailabilityFormDto {
  @ApiProperty({ example: '2027-01' })
  @Expose()
  month: string;

  @ApiProperty({ example: ['2027-01-03'] })
  @Expose()
  dates: string[];

  @ApiProperty({ nullable: true })
  @Expose()
  googleClientId: string | null;

  @ApiProperty({ type: [MinistrySummaryDto] })
  @Expose()
  ministries: MinistrySummaryDto[];

  @ApiProperty({ type: [EventSummaryDto] })
  @Expose()
  events: EventSummaryDto[];

  constructor(data: AvailabilityFormDto) {
    Object.assign(this, data);
  }
}

export class MemberSearchResultDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty({ description: 'Requires Google sign-in' })
  @Expose()
  isSecured: boolean;

  constructor(member: Members, isSecured: boolean) {
    this.id = member?.id;
    this.name = member?.name;
    this.isSecured = isSecured;
  }
}

export class BlockedDateDto {
  @ApiProperty({ example: '2027-01-03' })
  @Expose()
  date: string;

  @ApiProperty()
  @Expose()
  hasReason: boolean;

  @ApiProperty({
    nullable: true,
    description: 'Only returned to members who signed in with Google',
  })
  @Expose()
  reason: string | null;

  constructor(item: MemberUnavailability, canSeeReason: boolean) {
    this.date = item?.unavailable_date;
    this.hasReason = !!item?.reason;
    this.reason = canSeeReason ? (item?.reason ?? null) : null;
  }
}

export class MemberDatesDto {
  @ApiProperty({
    type: [BlockedDateDto],
    description: 'Blocked Sundays in the month of the link',
  })
  @Expose()
  dates: BlockedDateDto[];

  @ApiProperty({ description: 'Blocked Sundays the member still serves on' })
  @Expose()
  assignedDates: string[];

  constructor(dates: BlockedDateDto[], assignedDates: string[]) {
    this.dates = dates;
    this.assignedDates = assignedDates;
  }
}
