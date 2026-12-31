import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class EventDto {
  @ApiProperty({ example: 'Sunday Service - Novaliches', required: true })
  @IsNotEmpty()
  @IsString()
  eventName: string;

  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
  })
  eventType: string;

  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
  })
  location: string;

  @ApiProperty({ example: '0bca1998-c57b-4dac-a35d-11a20217f084' })
  area: string;
}
