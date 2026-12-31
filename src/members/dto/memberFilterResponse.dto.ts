import { Expose } from 'class-transformer';
import { Members } from '../entities/member.entity';
import { FilterResponseDto } from '../../shared/pagination/dto/filterResponse.dto';

export class MemberFilterResponseDto {
  @Expose()
  data: Members[];

  @Expose()
  filter: FilterResponseDto;
}
