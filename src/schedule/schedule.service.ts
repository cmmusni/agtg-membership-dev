import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Schedule } from './entities/schedule.entity';
import { ScheduleDto } from './dto/schedule.dto';
import { FilterScheduleDto } from './dto/filter-schedule.dto';

@Injectable()
export class ScheduleService {
  constructor(
    @InjectRepository(Schedule)
    private repository: Repository<Schedule>,
  ) {}

  findAll(filterDto: FilterScheduleDto) {
    let filter = {};
    if (filterDto && Object.keys(filterDto).length > 0) {
      filter = { where: { ...filterDto } };
    }

    return this.repository.find({ ...filter, relations: ['event'], order: { scheduleDate: 'DESC' } });
  }

  findById(id) {
    return this.repository.findOne({
      where: {
        id: id,
      },
      relations: ['event'],
    });
  }

  async create(createDto: ScheduleDto) {
    try {
      const data = plainToInstance(Schedule, createDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: ScheduleDto) {
    try {
      const data = plainToInstance(Schedule, updateDto);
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
        scheduleDate: data[0].scheduleDate,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };
}
