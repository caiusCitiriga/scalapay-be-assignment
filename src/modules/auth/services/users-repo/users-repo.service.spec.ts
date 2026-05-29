import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { UsersRepoService } from './users-repo.service';
import { User } from '../../models/user.model';

describe('UsersRepoService', () => {
  let service: UsersRepoService;
  let userModel: { create: jest.Mock; findOne: jest.Mock };

  const userData = { username: 'alice', salt: 'salt123', password: 'hashed' };

  beforeEach(async () => {
    userModel = { create: jest.fn(), findOne: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersRepoService,
        { provide: getModelToken(User), useValue: userModel },
      ],
    }).compile();

    service = module.get(UsersRepoService);
  });

  // ---------------------------------------------------------------------------
  describe('create', () => {
    it('creates a user and returns it as a plain object', async () => {
      const created = { id: 1, ...userData };
      userModel.create.mockResolvedValueOnce({
        toJSON: jest.fn().mockReturnValue(created),
      });

      const result = await service.create(userData as any);

      expect(result).toEqual(created);
      expect(userModel.create).toHaveBeenCalledWith({
        ...userData,
        id: undefined,
      });
    });
  });

  // ---------------------------------------------------------------------------
  describe('getByUsername', () => {
    it('returns the user as a plain object when found', async () => {
      const found = { id: 1, ...userData };
      userModel.findOne.mockResolvedValueOnce({
        toJSON: jest.fn().mockReturnValue(found),
      });

      expect(await service.getByUsername('alice')).toEqual(found);
      expect(userModel.findOne).toHaveBeenCalledWith({
        where: { username: 'alice' },
      });
    });

    it('returns undefined when the user does not exist', async () => {
      userModel.findOne.mockResolvedValueOnce(null);
      expect(await service.getByUsername('nobody')).toBeUndefined();
    });
  });
});
