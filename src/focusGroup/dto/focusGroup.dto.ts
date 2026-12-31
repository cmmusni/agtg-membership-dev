import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class FocusGroupDto {
  @ApiProperty({
    example: 'Men and Women',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  group: string;

  @ApiProperty({
    example: '(Married, Widowed, Single Parent, Separated)',
  })
  description: string;
}
