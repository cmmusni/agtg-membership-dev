import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { LifeGroupSubTopic } from './entities/lifeGroupSubTopic.entity';
import { LifeGroupSubTopicDto } from './dto/lifeGroupSubTopic.dto';
import { FilterLifeGroupSubTopicDto } from './dto/filter-lifeGroupSubTopic.dto';

@Injectable()
export class LifeGroupSubTopicService {
  constructor(
    @InjectRepository(LifeGroupSubTopic)
    private repository: Repository<LifeGroupSubTopic>,
  ) {}

  findAll(filterDto: FilterLifeGroupSubTopicDto) {
    let filter = {};
    if (filterDto && Object.keys(filterDto).length > 0) {
      const newFilterDto = plainToInstance(LifeGroupSubTopic, filterDto, {
        excludeExtraneousValues: true,
        exposeUnsetFields: false,
      });
      filter = { where: { ...newFilterDto } };
    }

    return this.repository.find({ ...filter, relations: ['life_group_topic'] });
  }

  findById(id) {
    return this.repository.findOne({
      where: {
        id: id,
      },
      relations: ['life_group_topic'],
    });
  }

  async create(createDto: LifeGroupSubTopicDto) {
    try {
      const data = plainToInstance(LifeGroupSubTopic, createDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: LifeGroupSubTopicDto) {
    try {
      const data = plainToInstance(LifeGroupSubTopic, updateDto);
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
        name: data[0].name,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };
}
