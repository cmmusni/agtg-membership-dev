import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Area } from './entities/area.entity';
import { AreaDto } from './dto/area.dto';

@Injectable()
export class AreaService {
  constructor(
    @InjectRepository(Area)
    private repository: Repository<Area>,
  ) {}

  findAll() {
    return this.repository.find({
      order: {
        area: 'ASC',
      },
    });
  }

  findById(id) {
    return this.repository.findOne({
      where: {
        id: id,
      },
    });
  }

  findByArea(area) {
    return this.repository.findOne({
      where: {
        area: area,
      },
    });
  }

  async create(areaDto: AreaDto) {
    try {
      const data = plainToInstance(Area, areaDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: AreaDto) {
    try {
      const data = plainToInstance(Area, updateDto);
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
        area: data[0].area,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };
}
