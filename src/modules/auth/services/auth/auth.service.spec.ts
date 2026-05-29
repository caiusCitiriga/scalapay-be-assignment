import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsersRepoService } from '../users-repo/users-repo.service';
import { Config } from 'src/core/config/config';
import { AuthUtils } from '../../utils/auth.utils';
import {
  GenericAuthError,
  InvalidCredentialsError,
  UserNotFoundError,
} from '../../errors/auth.errors';

const mockUser = {
  id: 1,
  username: 'alice',
  salt: 'some-salt',
  password: 'hashed-password',
};

describe('AuthService', () => {
  let service: AuthService;
  let usersRepo: { getByUsername: jest.Mock; create: jest.Mock };
  let jwtService: { signAsync: jest.Mock };

  beforeEach(async () => {
    jest.spyOn(Config, 'TEST_USERNAME', 'get').mockReturnValue('alice');
    jest.spyOn(Config, 'TEST_PASSWORD', 'get').mockReturnValue('secret');

    usersRepo = {
      getByUsername: jest.fn().mockResolvedValue(mockUser),
      create: jest.fn().mockResolvedValue(undefined),
    };
    jwtService = { signAsync: jest.fn().mockResolvedValue('signed-jwt') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersRepoService, useValue: usersRepo },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    // Drain the microtask queue so the constructor's void checkTestUserPresence()
    // consumes its mock call before individual tests add their own Once overrides.
    await new Promise<void>((resolve) => setImmediate(resolve));

    service = module.get(AuthService);
  });

  afterEach(() => jest.restoreAllMocks());

  // ---------------------------------------------------------------------------
  describe('signIn', () => {
    it('throws UserNotFoundError when the user does not exist', async () => {
      usersRepo.getByUsername.mockResolvedValueOnce(undefined);
      await expect(service.signIn('unknown', 'pass')).rejects.toThrow(
        UserNotFoundError,
      );
    });

    it('throws InvalidCredentialsError when the password is wrong', async () => {
      usersRepo.getByUsername.mockResolvedValueOnce(mockUser);
      jest.spyOn(AuthUtils, 'isValidPassword').mockResolvedValueOnce(false);
      await expect(service.signIn('alice', 'wrong')).rejects.toThrow(
        InvalidCredentialsError,
      );
    });

    it('returns a JWT string when credentials are valid', async () => {
      usersRepo.getByUsername.mockResolvedValueOnce(mockUser);
      jest.spyOn(AuthUtils, 'isValidPassword').mockResolvedValueOnce(true);
      expect(await service.signIn('alice', 'secret')).toBe('signed-jwt');
    });

    it('throws GenericAuthError when bcrypt throws during password verification', async () => {
      usersRepo.getByUsername.mockResolvedValueOnce(mockUser);
      jest
        .spyOn(AuthUtils, 'isValidPassword')
        .mockRejectedValueOnce(new Error('bcrypt failure'));
      await expect(service.signIn('alice', 'pass')).rejects.toThrow(
        GenericAuthError,
      );
    });

    it('throws GenericAuthError when JWT signing fails', async () => {
      usersRepo.getByUsername.mockResolvedValueOnce(mockUser);
      jest.spyOn(AuthUtils, 'isValidPassword').mockResolvedValueOnce(true);
      jwtService.signAsync.mockRejectedValueOnce(new Error('signing error'));
      await expect(service.signIn('alice', 'secret')).rejects.toThrow(
        GenericAuthError,
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('checkTestUserPresence / seedTestUser (constructor side-effect)', () => {
    it('seeds the test user when it does not exist yet', async () => {
      const seedRepo = {
        getByUsername: jest.fn().mockResolvedValue(undefined),
        create: jest.fn().mockResolvedValue(undefined),
      };

      jest.spyOn(Config, 'TEST_USERNAME', 'get').mockReturnValue('alice');
      jest.spyOn(Config, 'TEST_PASSWORD', 'get').mockReturnValue('secret');
      jest.spyOn(AuthUtils, 'generateSalt').mockResolvedValue('mock-salt');
      jest.spyOn(AuthUtils, 'hashPassword').mockResolvedValue('mock-hash');

      await Test.createTestingModule({
        providers: [
          AuthService,
          { provide: UsersRepoService, useValue: seedRepo },
          { provide: JwtService, useValue: { signAsync: jest.fn() } },
        ],
      }).compile();

      await new Promise<void>((resolve) => setImmediate(resolve));

      expect(seedRepo.create).toHaveBeenCalledWith({
        salt: 'mock-salt',
        password: 'mock-hash',
        username: 'alice',
      });
    });
  });
});
