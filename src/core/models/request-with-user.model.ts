import { Request } from 'express';
import { IUser } from 'src/modules/auth/models/user.model';

export interface IRequestWithUser extends Request {
  user?: IUser;
}
