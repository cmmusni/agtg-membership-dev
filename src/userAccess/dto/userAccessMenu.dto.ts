import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UserAccessMenuDto {
  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
  })
  userAccess: string;

  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
  })
  menu: string;
  
  @ApiProperty({ example: true })
  @IsBoolean()
  isAdmin: boolean;
}
