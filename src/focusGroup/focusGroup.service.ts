import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { FocusGroup } from './entities/focusGroup.entity';
import { FocusGroupDto } from './dto/focusGroup.dto';
import { FocusGroupTopic } from './entities/focusGroupTopic.entity';
import { FocusGroupTopicDto } from './dto/focusGroupTopic.dto';

@Injectable()
export class FocusGroupService {
  constructor(
    @InjectRepository(FocusGroup)
    private repository: Repository<FocusGroup>,
    @InjectRepository(FocusGroupTopic)
    private topicRepository: Repository<FocusGroupTopic>,
  ) {}

  findAll() {
    return this.repository.find({
      order: {
        group: 'ASC'
      }
    });
  }

  findById(id) {
    return this.repository.findOne({
      where: {
        id: id,
      },
    });
  }

  async findTopicByGroupId(focusGroupId) {
    return this.topicRepository.find({
      where: {
        focus_group: { id: focusGroupId },
      },
      relations: ['focus_group', 'life_group_topic'],
    });
  }

  findByGroup(group: string) {
    return this.repository.findOne({
      where: {
        group: group,
      },
    });
  }

  async create(areaDto: FocusGroupDto) {
    try {
      const data = plainToInstance(FocusGroup, areaDto);
      return this.repository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  async createGroupTopic(groupTopicDto: FocusGroupTopicDto) {
    try {
      const data = plainToInstance(FocusGroupTopic, groupTopicDto);
      return this.topicRepository.save(data);
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  update(id: string, updateDto: FocusGroupDto) {
    try {
      const data = plainToInstance(FocusGroup, updateDto);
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
        area: data[0].group,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };

  removeTopic = async (id: string) => {
    try {
      const data = await this.topicRepository.find({ where: { id: id }, relations: ['focus_group', 'life_group_topic'], });
      this.topicRepository.remove(data);

      if (data.length === 0) {
        throw {
          message: 'Something went wrong! Please try again.',
        };
      }

      return {
        message: 'Successfully deleted',
        id,
        focus_group: data[0].focus_group.group,
        life_group_topic: data[0].life_group_topic.name,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };
}
