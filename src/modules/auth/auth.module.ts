import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthService } from './services/auth/auth.service';
import { AuthController } from './auth.controller';
import { User } from './models/user.model';
import { SequelizeModule } from '@nestjs/sequelize';
import { Config } from 'src/core/config/config';
import { UsersRepoService } from './services/users-repo/users-repo.service';

@Module({
  imports: [
    SequelizeModule.forFeature([User]),
    JwtModule.register({
      global: true,
      secret: Config.JWT_SECRET,
      signOptions: { expiresIn: '30d' },
    }),
  ],
  providers: [AuthService, UsersRepoService],
  controllers: [AuthController],
})
export class AuthModule {}
