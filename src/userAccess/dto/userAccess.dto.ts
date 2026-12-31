import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';

export class UserAccessDto {
  @ApiProperty({ example: 'admin', required: true })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  isOwner: boolean;
}
