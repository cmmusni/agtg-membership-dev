import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class MemberFileUploadDto {
  @ApiProperty({
    description: 'CSV file',
    format: 'binary',
  })
  @Expose()
  files: Express.Multer.File[];
}
