import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MemberIdentity } from './entities/memberIdentity.entity';
import { GoogleTokenVerifier } from './googleTokenVerifier';
import { MemberIdentityController } from './memberIdentity.controller';
import { MemberIdentityService } from './memberIdentity.service';

@Module({
  imports: [TypeOrmModule.forFeature([MemberIdentity]), JwtModule.register({})],
  controllers: [MemberIdentityController],
  providers: [MemberIdentityService, GoogleTokenVerifier],
  exports: [MemberIdentityService],
})
export class MemberIdentityModule {}
