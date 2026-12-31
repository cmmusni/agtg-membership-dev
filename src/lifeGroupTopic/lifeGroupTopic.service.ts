import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { LifeGroupTopic } from './entities/lifeGroupTopic.entity';
import { LifeGroupTopicDto } from './dto/lifeGroupTopic.dto';
import { FilterLifeGroupTopicDto } from './dto/filter-lifeGroupTopic.dto';

@Injectable()
export class LifeGroupTopicService {
  constructor(
    @InjectRepository(LifeGroupTopic)
    private repository: Repository<LifeGroupTopic>,
  ) {}

  findAll(filterDto: FilterLifeGroupTopicDto) {
    let filter = {};
    if (filterDto && Object.keys(filterDto)?.length > 0) {
      filter = { where: filterDto };
    }

    return this.repository.find({
      ...filter,
    });
  }

  findById(id) {
    return this.repository.findOne({
      where: {
        id: id,
      },
    });
  }

  async create(createDto: LifeGroupTopicDto) {
    try {
      const data = plainToInstance(LifeGroupTopic, createDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: LifeGroupTopicDto) {
    try {
      const data = plainToInstance(LifeGroupTopic, updateDto);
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
