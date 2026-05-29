import { Injectable } from '@nestjs/common';
import { IUser, User } from '../../models/user.model';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class UsersRepoService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  async create(user: IUser): Promise<User> {
    const result = await this.userModel.create({
      ...user,
      id: undefined,
    });
    return result.toJSON();
  }

  async getByUsername(username: string): Promise<User | undefined> {
    const result = await this.userModel.findOne({
      where: { username: username },
    });
    return result?.toJSON();
  }
}
