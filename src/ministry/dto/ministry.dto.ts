import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class MinistryDto {
  @ApiProperty({ example: 'Worship Team' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiPropertyOptional({
    example: 7,
    description: 'Display position. New ministries go last when omitted.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({
    example: false,
    default: false,
    description:
      'Whether members assigned here may also be assigned to other ministries on the same date. Every ministry involved must allow it.',
  })
  @IsOptional()
  @IsBoolean()
  allowOtherMinistries?: boolean;
}

export class UpdateMinistryDto extends PartialType(MinistryDto) {}
