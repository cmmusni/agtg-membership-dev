import { IsOptional } from 'class-validator';
import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class MemberFullDeleteDto {
  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
  })
  @IsOptional()
  @Expose()
  leaderId?: string;
}
