import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Menu } from './entities/menu.entity';
import { MenuDto } from './dto/menu.dto';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Menu)
    private repository: Repository<Menu>,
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

  async create(createDto: MenuDto) {
    try {
      const data = plainToInstance(Menu, createDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: MenuDto) {
    try {
      const data = plainToInstance(Menu, updateDto);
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
