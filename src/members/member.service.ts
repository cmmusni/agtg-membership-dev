import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExternalMemberType, Gender, Members, MemberType } from './entities/member.entity';
import { ILike, IsNull, Repository } from 'typeorm';
import { MemberDto } from './dto/member.dto';
import { instanceToInstance, plainToInstance } from 'class-transformer';
import { FocusGroupService } from '../focusGroup/focusGroup.service';
import { AreaService } from '../area/area.service';
import { LocationService } from '../location/location.service';
import { PageOptionsDto } from '../shared/pagination/page-option.dto';
import { PageMetaDto } from '../shared/pagination/page-meta.dto';
import { MemberFilterResponseDto } from './dto/memberFilterResponse.dto';
import { FilterResponseDto } from 'src/shared/pagination/dto/filterResponse.dto';
import { MemberFilterDto } from './dto/memberFilter.dto';
import { MemberAreaDto } from './dto/memberArea.dto';
import { Attendance } from 'src/attendance/entities/attendance.entity';
import { CellgroupLeaderService } from 'src/cellgroupLeaders/cellgroup-leader.service';
import { ArchiveMemberDto } from './dto/archiveMember.dto';
import { MemberFullDeleteDto } from './dto/memberFullDelete.dto';

@Injectable()
export class MemberService {
  constructor(
    @InjectRepository(Members)
    private membersRepository: Repository<Members>,
    private focusGroupService: FocusGroupService,
    private areaService: AreaService,
    private locationService: LocationService,
    private cellgroupLeaderService: CellgroupLeaderService,

    @InjectRepository(Attendance)
    private readonly attendanceRepository: Repository<Attendance>,
  ) {}

  findAll() {
    return this.membersRepository.find({
      relations: ['area', 'location', 'focus_group'],
      order: {
        name: 'ASC',
      },
    });
  }
  async findAllWithFilter(
    filterDto: MemberFilterDto,
    pageOptionsDto: PageOptionsDto,
  ) {
    const transformedFilter = plainToInstance(Members, filterDto, {
      excludeExtraneousValues: true,
    });

    const queryBuilder = this.membersRepository.createQueryBuilder('members');
    const filter: any = {
      where: {},
    };

    if (transformedFilter && Object.keys(transformedFilter)?.length > 0) {
      Object.keys(transformedFilter).forEach((field) => {
        const value = transformedFilter[field];

        // 🔸 Boolean value (like isArchived)
        if (typeof value === 'boolean') {
          filter.where[field] = value;
          queryBuilder.andWhere(`members.${field} = :${field}`, {
            [field]: value,
          });
        }

        // 🔸 String value (apply ILIKE)
        else if (typeof value === 'string') {
          const metadata = this.membersRepository.metadata.findColumnWithPropertyName(
            field,
          );
          if(metadata && metadata.type === 'enum') {
            filter.where[field] = value;
            queryBuilder.andWhere(`members.${field} = :${field}`, {
              [field]: value,
            });
          } else {
            filter.where[field] = ILike(`%${value}%`);
            queryBuilder.andWhere(`members.${field}::text ILIKE :${field}`, {
              [field]: `%${value}%`,
            });
          }
        }

        // 🔸 Relation or object field (e.g., area, location)
        else if (value && typeof value === 'object') {
          if (value.id === 'null') value.id = IsNull();
          filter.where[field] = value;
          queryBuilder.andWhere({ [field]: value });
        }
      });
    }

    const itemCount = await queryBuilder.getCount();

    const entities = await this.membersRepository.find({
      ...filter,
      relations: [
        'area',
        'location',
        'focus_group',
        'leader',
        'leader.leader',
        'leader.leader.cg_leader',
      ],
      order: {
        name: pageOptionsDto.order,
      },
      skip: pageOptionsDto.skip,
      take: pageOptionsDto.take,
    });

    const pageMetaDto = plainToInstance(
      FilterResponseDto,
      new PageMetaDto({ itemCount, pageOptionsDto }),
    );

    return plainToInstance(MemberFilterResponseDto, {
      data: instanceToInstance(entities),
      filter: pageMetaDto,
    });
  }

  findById(id) {
    return this.membersRepository.findOne({
      where: {
        id: id,
      },
      relations: [
        'area',
        'location',
        'focus_group',
        'leader',
        'leader.member',
        'leader.leader',
        'leader.leader.cg_leader',
      ],
    });
  }

  findByName(name) {
    return this.membersRepository.findOne({
      where: {
        name: name,
      },
      relations: ['area', 'location', 'focus_group', 'leader'],
    });
  }

  async create(createMemberDto: MemberDto) {
    const isExistMember = await this.findByName(createMemberDto.name);
    if (isExistMember) {
      throw new ConflictException('Member already exists');
    }
    try {
      const leaderId = (createMemberDto as any)?.leader || undefined;
      const memberData = plainToInstance(Members, createMemberDto);
      const response = await this.membersRepository.save(memberData);

      await this.cellgroupLeaderService.saveOrUpdateCellgroupLeaderMember(
        response.id,
        leaderId,
      );
      return response;
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  async update(
    id: string,
    updateDto: MemberDto | MemberAreaDto | ArchiveMemberDto,
  ) {
    try {
      const leaderId = (updateDto as any)?.leader;
      const memberData = plainToInstance(Members, updateDto);
      delete memberData.leader;

      await this.membersRepository.update({ id: id }, memberData);

      // store new leaders data here
      if (leaderId) {
        await this.cellgroupLeaderService.saveOrUpdateCellgroupLeaderMember(
          id,
          leaderId,
        );
      } else if (leaderId === ""){
        await this.cellgroupLeaderService.removeMemberToItsLeader(
          id,
        );
      }

      return {
        message: 'successfully updated!',
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }

  remove = async (id: string) => {
    try {
      const members = await this.membersRepository.find({ where: { id: id } });
      this.membersRepository.remove(members);

      if (members.length === 0) {
        throw {
          message: 'Something went wrong! Please try again.',
        };
      }

      return {
        message: 'Successfully deleted',
        id,
        name: members[0].name,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  };

  bulkMemberUpload = async (data: any) => {
    data.data.forEach(async (member, index: number) => {
      if (!member[14]) member[14] = 'N/A';
      if (!member[15]) member[15] = 'First Timer';
      if (!member[13]) member[13] = '1990-01-01';
      const defaultLocation = 'Novaliches';
      if (index === 0) return;
      if (!member[1]) return;

      let focustGroup = await this.focusGroupService.findByGroup(member[14]);
      if (!focustGroup) {
        focustGroup = await this.focusGroupService.create({
          group: member[14],
          description: '',
        });
      }

      let area = await this.areaService.findByArea(member[15]);
      if (!area) {
        area = await this.areaService.create({ area: member[15] });
      }

      let location = await this.locationService.findByLocation(defaultLocation);
      if (!location) {
        location = await this.locationService.create({
          location: defaultLocation,
        });
      }

      const isExistMember = await this.findByName(member[1]);
      const currentData = {
        name: member[1],
        age: member[2],
        gender: member[3] === 'Female' ? Gender.FEMALE : Gender.MALE,
        address: member[4],
        contactNumber: member[5],
        facebookName: member[6],
        email: member[7],
        cellgroupLeader: member[8],
        nickname: member[9],
        emergencyContact: member[10],
        emergencyContactNumber: member[11],
        emergencyContactRelationship: member[12],
        birthday: new Date(member[13] || 'now'),
        focusGroup: focustGroup.id,
        area: area.id,
        invitedBy: '',
        location: location.id,
        leader: '',
        memberType: MemberType.INTERNAL,
        externalMemberType: ExternalMemberType.MEMBER,
      };
      if (!isExistMember) {
        await this.create(currentData);
      } else {
        await this.update(isExistMember.id, currentData);
      }
    });
  };

  async deleteMemberAndAttendance(
    memberId: string,
    deleteDto: MemberFullDeleteDto,
  ): Promise<{ message: string; id: string; name: string }> {
    try {
      const members = await this.membersRepository.find({
        where: { id: memberId },
      });
      const memberData = members[0];

      await this.attendanceRepository.delete({ member: { id: memberId } });

      // detach member from cellgroup leader
      await this.cellgroupLeaderService.removeMemberToItsLeader(memberId);

      // get member leader data if member is a leader
      const memberLeaderData = await this.cellgroupLeaderService.findOneByCgLeaderMemberId(memberId);
      if(memberLeaderData) {
        // remove member from leader's members
        await this.cellgroupLeaderService.removeLeaderMember(memberLeaderData.id);
      }

      await this.cellgroupLeaderService.delete(memberId);

      await this.membersRepository.delete({ id: memberId });

      return {
        message: `Member ${memberId} and their attendance records were deleted.`,
        id: memberId,
        name: memberData.name,
      };
    } catch {
      throw {
        message: 'Something went wrong! Please try again.',
      };
    }
  }
}
