import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MemberService } from './member.service';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { MemberDto } from './dto/member.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { MemberFileUploadDto } from './dto/memberFile.dto';
import { csvFileName } from '../shared/utils/csvUpload';
import { readFileSync } from 'fs';
import { join } from 'path';
import { UPLOAD_DIR } from '../shared/utils/uploadDir';
import { parse } from 'papaparse';
import { PageOptionsDto } from '../shared/pagination/page-option.dto';
import { MemberFilterDto } from './dto/memberFilter.dto';
import { plainToInstance } from 'class-transformer';
import { MemberAreaDto } from './dto/memberArea.dto';
import { Attendance } from '../attendance/entities/attendance.entity';
import { HasAttendanceDto } from './dto/hasAttendance.dto';
import { ArchiveMemberDto } from './dto/archiveMember.dto';
import { MemberFullDeleteDto } from './dto/memberFullDelete.dto';
import { IsCellgroupLeaderDto } from './dto/isCellgroupLeader.dto';
import { CellgroupLeader } from '../cellgroupLeaders/entities/cellgroup-leader.entity';
import { CellgroupLeaderService } from '../cellgroupLeaders/cellgroup-leader.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('Member')
@Controller('/members')
export class MemberController {
  constructor(
    private readonly memberService: MemberService,
    private readonly cellgroupLeaderService: CellgroupLeaderService,
    @InjectRepository(Attendance)
    private readonly attendanceRepository: Repository<Attendance>,
  ) {}

  @Post()
  create(@Body() createUMemberDto: MemberDto) {
    const response = this.memberService.create(createUMemberDto);
    return response;
  }

  @Get('/')
  async findAll() {
    const response = await this.memberService.findAll();
    return response;
  }

  @Get('/filter')
  async findAllWithFilter(
    @Query() filterDto: MemberFilterDto,
    @Query() pageOptionsDto: PageOptionsDto,
  ) {
    const response = await this.memberService.findAllWithFilter(
      plainToInstance(MemberFilterDto, filterDto, {
        excludeExtraneousValues: true,
      }),
      plainToInstance(PageOptionsDto, pageOptionsDto, {
        excludeExtraneousValues: true,
      }),
    );
    return response;
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('files', {
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: csvFileName,
      }),
    }),
  )
  @ApiConsumes('multipart/form-data')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async upload(@Body() body: MemberFileUploadDto) {
    const csvFile = readFileSync(join(UPLOAD_DIR, 'data.csv'));
    const csvData = csvFile.toString();

    const parseCsv = await parse(csvData, {
      headers: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.toLowerCase().replace('#', '').trim(),
      complete: (results) => results.data,
    });
    this.memberService.bulkMemberUpload(parseCsv);
  }

  @Get('/:id')
  async findById(@Param('id') id: string) {
    const response = await this.memberService.findById(id);
    if (!response) {
      return {
        message: 'Member not found',
      };
    }
    return response;
  }

  @Get(':id/has-attendance')
  async hasAttendance(
    @Param('id') memberId: string,
  ): Promise<HasAttendanceDto> {
    const count = await this.attendanceRepository.count({
      where: { member: { id: memberId } },
    });

    return new HasAttendanceDto(count > 0);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMemberDto: MemberDto) {
    return this.memberService.update(id, updateMemberDto);
  }

  @Patch('/area/:id')
  updateArea(@Param('id') id: string, @Body() updateMemberDto: MemberAreaDto) {
    return this.memberService.update(id, updateMemberDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.memberService.remove(id);
  }

  @Patch(':id/archive')
  updateArchiveStatus(
    @Param('id') id: string,
    @Body() archiveMemberDto: ArchiveMemberDto,
  ) {
    return this.memberService.update(id, archiveMemberDto);
  }

  @Delete(':id/full-delete')
  async deleteMemberAndAttendance(
    @Param('id') id: string,
    @Body() fullDeleteDto: MemberFullDeleteDto,
  ) {
    return this.memberService.deleteMemberAndAttendance(id, fullDeleteDto);
  }

  @Get(':id/is-cellgroup-leader')
  async isCellgroupLeader(
    @Param('id') memberId: string,
  ): Promise<IsCellgroupLeaderDto> {
    const exists = await this.cellgroupLeaderService.exists(memberId);

    return new IsCellgroupLeaderDto(exists);
  }
}
