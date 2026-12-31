import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

class FilterLifeGroupSubTopicDto {
  @ApiProperty({ example: '0bca1998-c57b-4dac-a35d-11a20217f084' })
  @Expose()
  id: string;
}

export class FilterLgFinisherDto {
  @Expose()
  lifeGroupSubTopic: FilterLifeGroupSubTopicDto;
}
