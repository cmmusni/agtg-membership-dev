import { Expose, Type } from 'class-transformer';

class UserMenuAccessDto {
  
  @Expose()  
  name: string;

  @Expose()
  link: string;

  @Expose()
  isAdmin: boolean;
}

export class ProfileDto {
  @Expose()
  id: string;

  @Expose()
  username: string;

  @Expose()
  email: string;

  @Expose()
  isOwner: Boolean;

  @Expose()
  @Type(() => UserMenuAccessDto)
  userMenuAccess: UserMenuAccessDto[];
}
