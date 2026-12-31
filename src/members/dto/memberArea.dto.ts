import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { Gender } from '../entities/member.entity';

export class MemberAreaDto {
  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
  })
  area: string;
}
