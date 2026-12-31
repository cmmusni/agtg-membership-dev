import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { EventType } from './entities/eventType.entity';
import { EventTypeDto } from './dto/eventType.dto';

@Injectable()
export class EventTypeService {
  constructor(
    @InjectRepository(EventType)
    private repository: Repository<EventType>,
  ) {}

  findAll() {
    return this.repository.find();
  }

  findById(id) {
    return this.repository.findOne({
      where: {
        id: id,
      },
    });
  }

  async create(createDto: EventTypeDto) {
    try {
      const data = plainToInstance(EventType, createDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: EventTypeDto) {
    try {
      const data = plainToInstance(EventType, updateDto);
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
        type: data[0].type,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };
}
