import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { ProductsRepoService } from './products-repo.service';
import { Product } from '../models/product.model';

describe('ProductsRepoService', () => {
  let service: ProductsRepoService;
  let productModel: {
    create: jest.Mock;
    destroy: jest.Mock;
    findByPk: jest.Mock;
    update: jest.Mock;
    findAndCountAll: jest.Mock;
  };

  const mockData = {
    id: 1,
    name: 'Widget',
    productToken: 'WGT-001',
    price: '19.99',
    stock: 50,
  };
  const mockInstance = () => ({ toJSON: jest.fn().mockReturnValue(mockData) });

  beforeEach(async () => {
    productModel = {
      create: jest.fn(),
      destroy: jest.fn(),
      findByPk: jest.fn(),
      update: jest.fn(),
      findAndCountAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsRepoService,
        { provide: getModelToken(Product), useValue: productModel },
      ],
    }).compile();

    service = module.get(ProductsRepoService);
  });

  // ---------------------------------------------------------------------------
  describe('createNew', () => {
    it('delegates to model.create and returns the result', async () => {
      const inst = mockInstance();
      productModel.create.mockResolvedValueOnce(inst);
      const dto = { name: 'Widget', productToken: 'WGT-001', price: '19.99', stock: 50 };

      expect(await service.createNew(dto)).toBe(inst);
      expect(productModel.create).toHaveBeenCalledWith(dto);
    });
  });

  // ---------------------------------------------------------------------------
  describe('delete', () => {
    it('returns true when a row is destroyed', async () => {
      productModel.destroy.mockResolvedValueOnce(1);
      expect(await service.delete(1)).toBe(true);
    });

    it('returns false when no row is destroyed', async () => {
      productModel.destroy.mockResolvedValueOnce(0);
      expect(await service.delete(99)).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  describe('getById', () => {
    it('returns the model instance when found', async () => {
      const inst = mockInstance();
      productModel.findByPk.mockResolvedValueOnce(inst);
      expect(await service.getById(1)).toBe(inst);
    });

    it('returns null when not found', async () => {
      productModel.findByPk.mockResolvedValueOnce(null);
      expect(await service.getById(99)).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  describe('updateStock', () => {
    it('updates the stock column and returns the refreshed instance', async () => {
      const updatedInst = { toJSON: jest.fn().mockReturnValue({ ...mockData, stock: 99 }) };
      productModel.update.mockResolvedValueOnce([1]);
      productModel.findByPk.mockResolvedValueOnce(updatedInst);

      const result = await service.updateStock(1, 99);

      expect(productModel.update).toHaveBeenCalledWith(
        { stock: 99 },
        { where: { id: 1 } },
      );
      expect(result).toBe(updatedInst);
    });
  });

  // ---------------------------------------------------------------------------
  describe('getAll', () => {
    it('calls findAndCountAll with pagination params and returns the result', async () => {
      const paginated = { rows: [mockInstance()], count: 1 };
      productModel.findAndCountAll.mockResolvedValueOnce(paginated);

      const result = await service.getAll({ limit: 10, offset: 0 } as any);

      expect(productModel.findAndCountAll).toHaveBeenCalledWith({
        limit: 10,
        offset: 0,
      });
      expect(result).toBe(paginated);
    });
  });
});
