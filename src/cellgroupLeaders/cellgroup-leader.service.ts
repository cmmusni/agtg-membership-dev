import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CellgroupLeader } from './entities/cellgroup-leader.entity';
import { Repository } from 'typeorm';
import { Members } from '../members/entities/member.entity';
import { CreateCellgroupLeaderDto } from './dto/create-cellgroup-leader.dto';
import { CellgroupLeaderMember } from './entities/cellgroup-leader-member.entity';

@Injectable()
export class CellgroupLeaderService {
  constructor(
    @InjectRepository(CellgroupLeader)
    private readonly leaderRepo: Repository<CellgroupLeader>,

    @InjectRepository(Members)
    private readonly memberRepo: Repository<Members>,

    @InjectRepository(CellgroupLeaderMember)
    private readonly cglmRepo: Repository<CellgroupLeaderMember>,
  ) {}

  async assign(dto: CreateCellgroupLeaderDto): Promise<CellgroupLeader> {
    const member = await this.memberRepo.findOne({
      where: { id: dto.memberId },
    });
    if (!member) throw new NotFoundException('Member not found');

    const existing = await this.leaderRepo.findOne({
      where: { member: { id: dto.memberId } },
    });
    if (existing) return existing;

    const leader = this.leaderRepo.create({ cg_leader: { id :member.id } });
    return this.leaderRepo.save(leader);
  }

  async unassign(leaderId: string): Promise<void> {
    const leader = await this.leaderRepo.findOne({
      where: { id: leaderId },
    });
    if (!leader) throw new NotFoundException('Leader not found');
    await this.leaderRepo.remove(leader);
  }

  async removeMemberToItsLeader(memberId: string): Promise<void> {
    const cgLeaderMember = await this.cglmRepo.findOne({
      where: { member: { id: memberId } } });
    if (cgLeaderMember) await this.cglmRepo.remove(cgLeaderMember);
  }

  async removeLeaderMember(leaderId: string): Promise<void> {
    await this.cglmRepo.delete({ leader: { id: leaderId } });
  }

  async findAll(): Promise<CellgroupLeader[]> {
    return this.leaderRepo.find({
      relations: ['member', 'cg_leader', 'member.member'],
    });
  }

  async findOne(id: string): Promise<CellgroupLeader> {
    const leader = await this.leaderRepo.findOne({
      where: { id },
      relations: ['member'],
    });
    if (!leader) throw new NotFoundException('Leader not found');
    return leader;
  }

  async findOneByCgLeaderMemberId(memberId: string): Promise<CellgroupLeader> {
    const leader = await this.leaderRepo.findOne({
      where: { cg_leader: { id: memberId } },
      relations: ['member', 'cg_leader'],
    });
    return leader;
  }

  async delete(memberId: string): Promise<CellgroupLeader> {
    const leaderData = await this.leaderRepo.findOne({ where: { cg_leader: { id: memberId } } });
    await this.leaderRepo.delete({ cg_leader: { id: memberId } });
    return leaderData
  }

  async exists(memberId: string): Promise<boolean> {
    const exists = await this.leaderRepo.exists({
      where: { cg_leader: { id: memberId } },
    });
    return exists;
  }

  async saveOrUpdateCellgroupLeaderMember(
    memberId: string,
    leaderId: string | null,
  ): Promise<CellgroupLeaderMember | void> {
    const leader = await this.cglmRepo.findOne({
      where: { member: { id: memberId } },
    });

    if (!leaderId) {
      if (leader) {
        await this.cglmRepo.remove(leader);
      }
      return;
    }

    if (!leader) {
      const newLeader = this.cglmRepo.create({
        member: { id: memberId },
        leader: { id: leaderId },
      });
      return this.cglmRepo.save(newLeader);
    } else {
      const existingLeader = await this.leaderRepo.findOne({
        where: { id: leaderId },
      });

      if (!existingLeader) throw new NotFoundException('Leader not found');

      leader.leader = existingLeader;
      return await this.cglmRepo.save(leader);
    }
  }
}
