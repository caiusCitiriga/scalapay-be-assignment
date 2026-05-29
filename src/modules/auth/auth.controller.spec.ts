import { Test, TestingModule } from '@nestjs/testing';
import {
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './services/auth/auth.service';
import { SignInDto } from './dto/sign-in.dto';
import {
  InvalidCredentialsError,
  UserNotFoundError,
} from './errors/auth.errors';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: { signIn: jest.Mock };

  beforeEach(async () => {
    authService = { signIn: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get(AuthController);
  });

  // ---------------------------------------------------------------------------
  describe('signIn', () => {
    const dto: SignInDto = { username: 'alice', password: 'secret' };

    it('returns the JWT string on successful sign-in', async () => {
      authService.signIn.mockResolvedValueOnce('jwt.signed.token');
      expect(await controller.signIn(dto)).toBe('jwt.signed.token');
      expect(authService.signIn).toHaveBeenCalledWith('alice', 'secret');
    });

    it('throws UnauthorizedException when the user is not found', async () => {
      authService.signIn.mockRejectedValueOnce(new UserNotFoundError('alice'));
      await expect(controller.signIn(dto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('throws UnauthorizedException when credentials are invalid', async () => {
      authService.signIn.mockRejectedValueOnce(new InvalidCredentialsError());
      await expect(controller.signIn(dto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('throws InternalServerErrorException on unexpected errors', async () => {
      authService.signIn.mockRejectedValueOnce(new Error('db connection lost'));
      await expect(controller.signIn(dto)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('getUserInfo', () => {
    it('returns the user sub', () => {
      const mockUser = { sub: 7 };
      expect(controller.getUserInfo(mockUser)).toBe(7);
    });
  });
});
