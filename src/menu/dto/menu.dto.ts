import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class MenuDto {
  @ApiProperty({ example: 'Dashboard', required: true })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: '/users', required: true })
  @IsNotEmpty()
  @IsString()
  link: string;
}
