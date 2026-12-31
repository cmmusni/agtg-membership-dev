import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Event } from './entities/event.entity';
import { EventDto } from './dto/event.dto';
import { FilterEventDto } from './dto/filter-event.dto';

@Injectable()
export class EventService {
  constructor(
    @InjectRepository(Event)
    private repository: Repository<Event>,
  ) {}

  findAll(filterDto: FilterEventDto) {
    let filter = {};
    if (filterDto && Object.keys(filterDto)?.length > 0) {
      filter = { where: filterDto };
    }

    return this.repository.find({
      ...filter,
      relations: ['area', 'location', 'event_type'],
    });
  }

  findById(id) {
    return this.repository.findOne({
      where: {
        id: id,
      },
      relations: ['area', 'location', 'event_type'],
    });
  }

  async create(createDto: EventDto) {
    try {
      const data = plainToInstance(Event, createDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: EventDto) {
    try {
      const data = plainToInstance(Event, updateDto);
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
        event_name: data[0].event_name,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };
}
