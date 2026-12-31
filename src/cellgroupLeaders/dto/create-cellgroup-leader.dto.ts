import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateCellgroupLeaderDto {
  @ApiProperty({
    description: 'UUID of the member to assign as a Cellgroup Leader',
    example: 'b12c93a6-6d9e-4db0-a6cb-48c5147b89c2',
  })
  @IsUUID()
  memberId: string;
}
