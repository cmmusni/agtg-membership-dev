import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';
import { MemberIdentity } from '../entities/memberIdentity.entity';

export class GoogleCredentialDto {
  @ApiProperty({ description: 'ID token returned by Google Sign-In' })
  @IsString()
  @IsNotEmpty()
  credential: string;
}

export class MemberSessionDto {
  @ApiProperty({ description: 'Send as the X-Member-Session header' })
  @Expose()
  session: string;

  constructor(session: string) {
    this.session = session;
  }
}

export class MemberIdentityDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  memberName: string;

  @ApiProperty()
  @Expose()
  email: string;

  @ApiProperty()
  @Expose()
  createdDate: string;

  constructor(identity: MemberIdentity) {
    this.id = identity?.id;
    this.memberName = identity?.member?.name;
    this.email = identity?.email;
    this.createdDate = identity?.created_date;
  }
}
