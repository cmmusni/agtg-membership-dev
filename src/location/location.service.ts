import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Location } from './entities/location.entity';
import { LocationDto } from './dto/location.dto';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(Location)
    private repository: Repository<Location>,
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

  findByLocation(location) {
    return this.repository.findOne({
      where: {
        location: location,
      },
    });
  }

  async create(createDto: LocationDto) {
    try {
      const data = plainToInstance(Location, createDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: LocationDto) {
    try {
      const data = plainToInstance(Location, updateDto);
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
        location: data[0].location,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };
}
