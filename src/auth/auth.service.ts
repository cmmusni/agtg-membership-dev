import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/users/user.service';
import * as bcrypt from 'bcrypt';
import { UserAccessService } from 'src/userAccess/userAccess.service';

interface UserAccessMenu {
  name: string;
  link: string;
  isAdmin: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UserService,
    private userMenuService: UserAccessService,
    private jwtService: JwtService
  ) { }

  async signIn(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findByUsername(username);
    const userMenu = user?.user_access?.id ? await this.userMenuService.findAllUserAccessMenuByUserAccessId(user?.user_access?.id || "") : [];
    const userAccessMenu = userMenu.map((item) => ({ name: item?.menu?.name || "", link: item?.menu?.link, isAdmin: item?.is_admin || false }));
    const isMatch = await bcrypt.compare(pass, user.password);


    if (!isMatch) {
      throw new UnauthorizedException();
    }
    return this.login(user, userAccessMenu);
  }

  async login(user: any, userAccessMenu: UserAccessMenu[]): Promise<any> {
    const payload = { username: user.username, email: user.email, id: user.id, isOwner: user?.user_access?.is_owner, userMenuAccess: userAccessMenu };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
