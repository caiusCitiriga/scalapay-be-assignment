import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IUser } from 'src/modules/auth/models/user.model';
import { IRequestWithUser } from '../models/request-with-user.model';

export const ReqUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request: IRequestWithUser = ctx.switchToHttp().getRequest();
    return request.user as IUser;
  },
);
