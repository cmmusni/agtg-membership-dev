import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { UserAccess } from './entities/userAccess.entity';
import { UserAccessDto } from './dto/userAccess.dto';
import { UserAccessMenu } from './entities/userAccessMenu.entity';
import { UserAccessMenuDto } from './dto/userAccessMenu.dto';

@Injectable()
export class UserAccessService {
  constructor(
    @InjectRepository(UserAccess)
    private repository: Repository<UserAccess>,
    @InjectRepository(UserAccessMenu)
    private userAccessMenuRepository: Repository<UserAccessMenu>,
  ) {}

  findAll() {
    return this.repository.find();
  }

  findUserAccessMenuAll() {
    return this.userAccessMenuRepository.find({
      relations: ['menu', 'user_access'],
    });
  }

  async findAllUserAccessMenuByUserAccessId(id: string) {
    return this.userAccessMenuRepository.find({
      where: {
        user_access: {
          id,
        }
      },
      relations: ['menu', 'user_access'],
    });
  }

  findById(id) {
    return this.repository.findOne({
      where: {
        id: id,
      },
    });
  }

  async create(createDto: UserAccessDto) {
    try {
      const data = plainToInstance(UserAccess, createDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  async createUserAccessMenu(createDto: UserAccessMenuDto) {
    try {
      const dataDto = plainToInstance(UserAccessMenu, createDto);
      return this.userAccessMenuRepository.save(dataDto);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: UserAccessDto) {
    try {
      const data = plainToInstance(UserAccess, updateDto);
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

  removeUserAccessMenu = async (id: string) => {
    try {
      const data = await this.userAccessMenuRepository.find({ where: { id: id } });
      this.userAccessMenuRepository.remove(data);

      if (data.length === 0) {
        throw {
          message: 'Something went wrong! Please try again.',
        };
      }

      return {
        message: 'Successfully deleted',
        id,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };
}
