import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  isDbError,
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
} from '../shared/utils/dbError';
import { MinistryDto, UpdateMinistryDto } from './dto/ministry.dto';
import { DeletedResponseDto } from './dto/ministryResponse.dto';
import { Ministry } from './entities/ministry.entity';

@Injectable()
export class MinistryService {
  constructor(
    @InjectRepository(Ministry)
    private readonly repository: Repository<Ministry>,
  ) {}

  findAll() {
    return this.repository.find({ order: { sort_order: 'ASC', name: 'ASC' } });
  }

  async findById(id: string) {
    const ministry = await this.repository.findOne({ where: { id } });
    if (!ministry) throw new NotFoundException('Ministry not found');
    return ministry;
  }

  async create({ name, sortOrder, allowOtherMinistries }: MinistryDto) {
    const sort_order =
      sortOrder ?? ((await this.repository.maximum('sort_order')) ?? 0) + 1;
    return this.save(
      this.repository.create({
        name,
        sort_order,
        allow_other_ministries: allowOtherMinistries ?? false,
      }),
    );
  }

  async update(
    id: string,
    { name, sortOrder, allowOtherMinistries }: UpdateMinistryDto,
  ) {
    const ministry = await this.findById(id);
    ministry.name = name ?? ministry.name;
    ministry.sort_order = sortOrder ?? ministry.sort_order;
    ministry.allow_other_ministries =
      allowOtherMinistries ?? ministry.allow_other_ministries;
    return this.save(ministry);
  }

  async remove(id: string) {
    await this.findById(id);
    try {
      await this.repository.delete({ id });
    } catch (error) {
      if (isDbError(error, PG_FOREIGN_KEY_VIOLATION)) {
        throw new ConflictException(
          'Ministry has assignments and cannot be deleted.',
        );
      }
      throw error;
    }
    return new DeletedResponseDto(id);
  }

  private async save(ministry: Ministry) {
    try {
      return await this.repository.save(ministry);
    } catch (error) {
      if (isDbError(error, PG_UNIQUE_VIOLATION)) {
        throw new ConflictException('Ministry already exists');
      }
      throw error;
    }
  }
}
