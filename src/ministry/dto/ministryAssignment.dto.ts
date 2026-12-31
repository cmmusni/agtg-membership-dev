import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import { IsDateOnly } from '../../shared/decorators/isDateOnly';

export class MinistryAssignmentDto {
  @ApiProperty({ example: '0bca1998-c57b-4dac-a35d-11a20217f084' })
  @IsUUID()
  ministry: string;

  @ApiProperty({ example: '0bca1998-c57b-4dac-a35d-11a20217f084' })
  @IsUUID()
  member: string;

  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
    description: 'Service, from /api/events',
  })
  @IsUUID()
  event: string;

  @ApiProperty({ example: '2027-01-03' })
  @IsDateOnly()
  date: string;
}

export class UpdateMinistryAssignmentDto extends PartialType(
  MinistryAssignmentDto,
) {}

export class FilterMinistryAssignmentDto {
  @ApiProperty({ example: '2027-01-01', description: 'First day, inclusive' })
  @IsDateOnly()
  from: string;

  @ApiProperty({ example: '2027-01-31', description: 'Last day, inclusive' })
  @IsDateOnly()
  to: string;

  @ApiPropertyOptional({ example: '0bca1998-c57b-4dac-a35d-11a20217f084' })
  @IsOptional()
  @IsUUID()
  ministry?: string;

  @ApiPropertyOptional({ example: '0bca1998-c57b-4dac-a35d-11a20217f084' })
  @IsOptional()
  @IsUUID()
  member?: string;

  @ApiPropertyOptional({ example: '0bca1998-c57b-4dac-a35d-11a20217f084' })
  @IsOptional()
  @IsUUID()
  event?: string;
}

export class FilterAssignableMemberDto {
  @ApiProperty({ example: '2027-01-03' })
  @IsDateOnly()
  date: string;

  @ApiPropertyOptional({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
    description: 'Ministry being scheduled; makes canAssign specific to it',
  })
  @IsOptional()
  @IsUUID()
  ministry?: string;

  @ApiPropertyOptional({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
    description:
      'Service being scheduled. Without it, canAssign cannot tell whether the member already holds the ministry at that service.',
  })
  @IsOptional()
  @IsUUID()
  event?: string;

  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @IsString()
  name?: string;
}
