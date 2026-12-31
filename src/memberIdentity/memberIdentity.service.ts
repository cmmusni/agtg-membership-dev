import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { createHmac } from 'crypto';
import { Repository } from 'typeorm';
import { Members } from '../members/entities/member.entity';
import { MemberIdentityDto, MemberSessionDto } from './dto/memberIdentity.dto';
import { MemberIdentity } from './entities/memberIdentity.entity';
import { GoogleTokenVerifier } from './googleTokenVerifier';

export const MEMBER_SESSION_HEADER = 'x-member-session';

const normalize = (email?: string) => email?.trim().toLowerCase() ?? '';

/**
 * Lets members secure their name on the public forms with Google. Unsecured
 * names stay open to anyone with the link.
 */
@Injectable()
export class MemberIdentityService {
  constructor(
    @InjectRepository(MemberIdentity)
    private readonly repository: Repository<MemberIdentity>,
    private readonly google: GoogleTokenVerifier,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  get googleClientId() {
    return this.google.clientId;
  }

  async findAll() {
    const identities = await this.repository.find({
      relations: ['member'],
      order: { member: { name: 'ASC' } },
    });
    return identities.map((identity) => new MemberIdentityDto(identity));
  }

  async findSecuredMemberIds(): Promise<Set<string>> {
    const identities = await this.repository.find({ relations: ['member'] });
    return new Set(identities.map(({ member }) => member.id));
  }

  /** Signs a member in, securing their name the first time. */
  async verify(member: Members, credential: string) {
    const account = await this.google.verify(credential);
    let identity = await this.findByMember(member.id);

    if (!identity) {
      const savedEmail = normalize(member.email);
      if (!savedEmail || savedEmail !== normalize(account.email)) {
        throw new ForbiddenException(
          'This Google account does not match the email we have for this name. Choose another account, or ask your church admin to update the email.',
        );
      }
      // Ignores the insert if a simultaneous request secured it first; the
      // account check below then decides.
      await this.repository
        .createQueryBuilder()
        .insert()
        .values({
          member: { id: member.id },
          google_sub: account.sub,
          email: account.email,
        })
        .orIgnore()
        .execute();
      identity = await this.findByMember(member.id);
    }

    if (identity?.google_sub !== account.sub) {
      throw new ForbiddenException(
        'This name is secured with a different Google account.',
      );
    }
    return new MemberSessionDto(
      await this.jwtService.signAsync(
        { sub: member.id, google: account.sub },
        { secret: this.sessionSecret, expiresIn: '12h' },
      ),
    );
  }

  /**
   * Rejects anyone but the owner of a secured name.
   * @returns whether the person was verified with Google
   */
  async assertCanActAs(memberId: string, session?: string): Promise<boolean> {
    const identity = await this.findByMember(memberId);
    if (!identity) return false;

    const payload = session
      ? await this.jwtService
          .verifyAsync(session, { secret: this.sessionSecret })
          .catch(() => null)
      : null;
    if (payload?.sub !== memberId || payload.google !== identity.google_sub) {
      throw new UnauthorizedException(
        'This name is secured. Sign in with Google to continue.',
      );
    }
    return true;
  }

  async remove(id: string) {
    const { affected } = await this.repository.delete({ id });
    if (!affected) throw new NotFoundException('Secured name not found');
  }

  private findByMember(memberId: string) {
    return this.repository.findOne({ where: { member: { id: memberId } } });
  }

  // Must differ from JWT_SECRET: anything signed with that is accepted as a
  // logged-in user by JwtAuthGuard.
  private get sessionSecret() {
    return createHmac('sha256', this.configService.get<string>('JWT_SECRET'))
      .update('member-session')
      .digest('hex');
  }
}
