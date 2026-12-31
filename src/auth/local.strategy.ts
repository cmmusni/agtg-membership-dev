import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(
    private authService: AuthService,
    private configService: ConfigService
  ) {
    super({ usernameField: 'username', passReqToCallback: true });
  }

  async validate(req: Request, username: string, password: string): Promise<any> {
    const captcha = req.body[`captcha`];
    const SECRET_KEY = this.configService.get<string>('RECAPTCHA_SECRET_KEY');
    const response = await this.verify(captcha, "");
    if (!response) {
      throw new UnauthorizedException();
    }
    const user = await this.authService.signIn(username, password);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }

  async verify(token: string, remoteIp?: string): Promise<boolean> {
    const SECRET_KEY = this.configService.get<string>('RECAPTCHA_SECRET_KEY');
    const url = `https://www.google.com/recaptcha/api/siteverify`;

    const params = new URLSearchParams();
    params.append('secret', SECRET_KEY);
    params.append('response', token);
    if (remoteIp) params.append('remoteip', remoteIp);

    try {
      const { data } = await axios.post(url, params);
      return data.success;
    } catch (error) {
      return false;
    }
  }
}
