import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class LifeGroupTopicDto {
  @ApiProperty({ example: 'Life Group Topic 1', required: true })
  @IsNotEmpty()
  @IsString()
  name: string;
}
