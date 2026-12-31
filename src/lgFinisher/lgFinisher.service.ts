import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { LgFinisher } from './entities/lgFinisher.entity';
import { LgFinisherDto } from './dto/lgFinisher.dto';
import { FilterLgFinisherDto } from './dto/filter-lgFinisher.dto';

@Injectable()
export class LgFinisherService {
  constructor(
    @InjectRepository(LgFinisher)
    private repository: Repository<LgFinisher>,
  ) {}

  findAll(filterDto: FilterLgFinisherDto) {
    let filter = {};
    if (filterDto && Object.keys(filterDto).length > 0) {
      filter = { where: { ...filterDto } };
    }
    return this.repository.find({
      ...filter,
      relations: ['member', 'lifeGroupSubTopic'],
    });
  }

  findById(id) {
    return this.repository.findOne({
      where: {
        id: id,
      },
      relations: ['member', 'lifeGroupSubTopic'],
    });
  }

  findByMemberId(id) {
    return this.repository.find({
      where: {
        member: { id },
      },
      relations: ['member', 'lifeGroupSubTopic'],
    });
  }

  async create(createDto: LgFinisherDto) {
    try {
      const data = plainToInstance(LgFinisher, createDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }
  
  async bulkCreate(createDto: LgFinisherDto[]) {
    try {
      const data = plainToInstance(LgFinisher, createDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: LgFinisherDto) {
    try {
      const data = plainToInstance(LgFinisher, updateDto);
      this.repository.update({ id: id }, data);

      return {
        message: 'Successfully updated!',
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  remove = async (id: string) => {
    try {
      const data = await this.repository.find({ where: { id: id } });
      await this.repository.remove(data);

      if (data.length === 0) {
        throw {
          message: 'Something went wrong! Please try again.',
        };
      }

      return {
        message: 'Successfully deleted',
        id,
        member: data[0].member,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };
  
  async deleteMany(ids: string[]): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .delete()
      .whereInIds(ids)
      .execute();
  }
}


