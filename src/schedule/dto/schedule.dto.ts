import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class ScheduleDto {
  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  event: string;

  @ApiProperty({ example: '2024-10-25T15:21:26.749Z', required: true })
  @ApiProperty({ type: Date, format: 'date' })
  @IsDateString()
  scheduleDate: Date;
}
