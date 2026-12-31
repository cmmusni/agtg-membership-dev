import { IsBoolean, IsOptional } from 'class-validator';
import { Expose, Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ArchiveMemberDto {
  @ApiProperty({
    example: true,
    required: true,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  @Expose()
  isArchived?: boolean;
}
