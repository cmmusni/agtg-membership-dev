import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class EventTypeDto {
  @ApiProperty({ example: 'Service', required: true })
  @IsNotEmpty()
  @IsString()
  type: string;
}
