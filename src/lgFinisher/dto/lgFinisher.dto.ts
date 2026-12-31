import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class LgFinisherDto {
  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
    required: false,
  })
  @IsString()
  id: string;

  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  lifeGroupSubTopic: string;

  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  member: string;

  @ApiProperty({ example: '2024-10-25T15:21:26.749Z' })
  @ApiProperty({ type: Date, format: 'date' })
  @IsDateString()
  finishDate: Date;
}
