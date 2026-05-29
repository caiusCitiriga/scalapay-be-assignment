import { JwtService } from '@nestjs/jwt';
import { Injectable, Logger } from '@nestjs/common';
import { UsersRepoService } from '../users-repo/users-repo.service';
import { AuthUtils } from '../../utils/auth.utils';
import { ErrorUtils } from 'src/core/utils/error.utils';
import { Config } from 'src/core/config/config';
import {
  GenericAuthError,
  InvalidCredentialsError,
  UserNotFoundError,
} from '../../errors/auth.errors';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly usersRepo: UsersRepoService,
  ) {
    void this.checkTestUserPresence();
  }

  async signIn(username: string, password: string): Promise<string> {
    const user = await this.usersRepo.getByUsername(username);
    if (!user) throw new UserNotFoundError(username);

    let isValidPassword: boolean;
    try {
      isValidPassword = await AuthUtils.isValidPassword(
        password,
        user.salt,
        user.password,
      );
    } catch (err) {
      this.logger.error(
        `Password verification error for "${username}": ${ErrorUtils.getMessageError(err)}`,
      );
      throw new GenericAuthError();
    }

    if (!isValidPassword) throw new InvalidCredentialsError();

    try {
      return await this.jwt.signAsync({ sub: user.id });
    } catch (err) {
      this.logger.error(
        `JWT signing error for "${username}": ${ErrorUtils.getMessageError(err)}`,
      );
      throw new GenericAuthError();
    }
  }

  private async checkTestUserPresence() {
    const user = await this.usersRepo.getByUsername(Config.TEST_USERNAME);
    if (!user) await this.seedTestUser();
    else this.logger.debug(`Found existing test user. Skipping seeding`);
  }

  private async seedTestUser() {
    const salt = await AuthUtils.generateSalt();
    const password = await AuthUtils.hashPassword(Config.TEST_PASSWORD, salt);
    await this.usersRepo.create({
      salt,
      password,
      username: Config.TEST_USERNAME,
    });
    this.logger.debug(`Seeded test user "${Config.TEST_USERNAME}"`);
  }
}
