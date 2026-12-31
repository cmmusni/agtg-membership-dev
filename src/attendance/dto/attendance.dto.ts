import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class AttendanceDto {
  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  schedule: string;

  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  member: string;
}
