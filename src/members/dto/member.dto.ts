import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Gender, MemberType, ExternalMemberType } from '../entities/member.entity';

export class MemberDto {
  @ApiProperty({ example: 'John Doe', required: true })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: '2024-10-25T15:21:26.749Z' })
  @ApiProperty({ type: Date, format: 'date' })
  @IsDateString()
  birthday: Date;

  @ApiProperty({ example: 'male' })
  @IsNotEmpty()
  @IsString()
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: 'internal' })
  @IsNotEmpty()
  @IsString()
  @IsEnum(MemberType)
  memberType: MemberType = MemberType.INTERNAL;

  @ApiProperty({ example: ExternalMemberType.MEMBER })
  @IsNotEmpty()
  @IsString()
  @IsEnum(ExternalMemberType)
  externalMemberType: ExternalMemberType = ExternalMemberType.MEMBER;

  @ApiProperty({ example: '18' })
  @IsString()
  age: string;

  @ApiProperty({ example: 'Blk 1, lot 1 Heavens Drive' })
  @IsString()
  address: string;

  @ApiProperty({ example: 'a@a.com' })
  @IsString()
  email: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  cellgroupLeader: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  nickname: string;

  @ApiProperty({ example: 'Jane Doe' })
  @IsString()
  emergencyContact: string;

  @ApiProperty({ example: '09111111111' })
  @IsString()
  emergencyContactNumber: string;

  @ApiProperty({ example: 'husband' })
  @IsString()
  emergencyContactRelationship: string;

  @ApiProperty({ example: '0bca1998-c57b-4dac-a35d-11a20217f084' })
  focusGroup: string;

  @ApiProperty({ example: '09111111111' })
  @IsString()
  contactNumber: string;

  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
  })
  invitedBy: string;

  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
  })
  area: string;

  @ApiProperty({
    example: '0bca1998-c57b-4dac-a35d-11a20217f084',
  })
  location: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  facebookName: string;

  @ApiProperty({ example: '0bca1998-c57b-4dac-a35d-11a20217f084' })
  @IsString()
  @IsOptional()
  leader?: string;
}
