import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class LocationDto {
  @ApiProperty({ example: 'Novaliches', required: true })
  @IsNotEmpty()
  @IsString()
  location: string;
}
