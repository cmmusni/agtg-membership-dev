import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class AreaDto {
  @ApiProperty({ example: 'area 1', required: true })
  @IsNotEmpty()
  @IsString()
  area: string;
}
