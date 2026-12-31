import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { MemberType } from '../entities/member.entity';

class IdFilter {
  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
    required: false,
  })
  @Expose()
  id: string;
}

export class MemberFilterDto {
  @ApiProperty({ example: 'John Doe', required: false })
  @Expose()
  name: string;

  @ApiProperty({ required: false })
  @Expose()
  focusGroup: IdFilter;

  @ApiProperty({ required: false })
  @Expose()
  area: IdFilter;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  @Expose()
  isArchived?: boolean;

  @ApiProperty({ required: false, example: MemberType.INTERNAL, default: MemberType.INTERNAL })
  @IsOptional()
  @Expose()
  memberType?: MemberType = MemberType.INTERNAL;
}
