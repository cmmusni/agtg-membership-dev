import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';
import { Attendance, AttendanceType } from './entities/attendance.entity';
import { AttendanceDto } from './dto/attendance.dto';
import { FilterAttendanceDto } from './dto/filter-attendance.dto';
import { MemberService } from 'src/members/member.service';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private repository: Repository<Attendance>,
    private memberService: MemberService,
  ) {}

  findAll(filterDto: FilterAttendanceDto) {
    let filter = {};
    if (filterDto && Object.keys(filterDto).length > 0) {
      filter = { where: { ...filterDto } };
    }
    return this.repository.find({
      ...filter,
      relations: ['member', 'schedule', 'member.area'],
      order: {
        member: {
          name: 'ASC',
        },
      },
    });
  }

  findById(id) {
    return this.repository.findOne({
      where: {
        id: id,
      },
      relations: ['members', 'schedule'],
    });
  }

  async create(createDto: AttendanceDto) {
    try {
      const duplicate = await this.repository.findOne({
        where: {
          member: { id: createDto.member },
          schedule: { id: createDto.schedule },
        },
      });

      if (duplicate) {
        throw new ConflictException(
          'Attendance already exists for this member on this event.',
        );
      }

      // 2. Determine Attendance Type
      let type = AttendanceType.Regular;
      const member = await this.memberService.findById(createDto.member);

      if (!member) {
        throw new NotFoundException('Member not found.');
      }

      if (!member?.area?.id) {
        const previousAttendance = await this.repository.findOne({
          where: { member: { id: createDto.member } },
          relations: ['member', 'schedule', 'member.area'],
        });

        if (!previousAttendance) {
          type = AttendanceType.FirstTimer;
        } else {
          type = AttendanceType.Timer;
        }
      }

      const data = plainToInstance(Attendance, {
        schedule: { id: createDto.schedule },
        member: { id: createDto.member },
        attendanceType: type,
      });

      return await this.repository.save(data);
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Something went wrong! Please try again.',
      );
    }
  }

  update(id: string, updateDto: AttendanceDto) {
    try {
      const data = plainToInstance(Attendance, updateDto);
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
        member: data[0].member,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };
}
