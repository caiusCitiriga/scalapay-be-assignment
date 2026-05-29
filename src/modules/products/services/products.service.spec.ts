import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { ProductsRepoService } from './products-repo.service';
import {
  DuplicatedProductError,
  GenericProductError,
  ProductNotFoundError,
} from '../errors/products.errors';
import { IProduct } from '../models/product.model';

const mockProductData: IProduct = {
  id: 1,
  name: 'Widget',
  productToken: 'WGT-001',
  price: '19.99',
  stock: 50,
};

function mockInstance(data: IProduct) {
  return { toJSON: jest.fn().mockReturnValue(data) };
}

describe('ProductsService', () => {
  let service: ProductsService;
  let repo: jest.Mocked<ProductsRepoService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: ProductsRepoService,
          useValue: {
            createNew: jest.fn(),
            getById: jest.fn(),
            getAll: jest.fn(),
            updateStock: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(ProductsService);
    repo = module.get(ProductsRepoService);
  });

  // ---------------------------------------------------------------------------
  describe('createNew', () => {
    const dto = {
      name: 'Widget',
      productToken: 'WGT-001',
      price: '19.99',
      stock: 50,
    };

    it('returns the created product as a plain object', async () => {
      repo.createNew.mockResolvedValueOnce(
        mockInstance(mockProductData) as any,
      );
      expect(await service.createNew(dto)).toEqual(mockProductData);
    });

    it('throws DuplicatedProductError on SequelizeUniqueConstraintError', async () => {
      const err = Object.assign(new Error('unique constraint'), {
        name: 'SequelizeUniqueConstraintError',
      });
      repo.createNew.mockRejectedValueOnce(err);
      await expect(service.createNew(dto)).rejects.toThrow(
        DuplicatedProductError,
      );
    });

    it('throws GenericProductError on unexpected DB errors', async () => {
      repo.createNew.mockRejectedValueOnce(new Error('connection lost'));
      await expect(service.createNew(dto)).rejects.toThrow(GenericProductError);
    });
  });

  // ---------------------------------------------------------------------------
  describe('getById', () => {
    it('returns the product as a plain object when found', async () => {
      repo.getById.mockResolvedValueOnce(mockInstance(mockProductData) as any);
      expect(await service.getById(1)).toEqual(mockProductData);
    });

    it('throws ProductNotFoundError when the repo returns null', async () => {
      repo.getById.mockResolvedValueOnce(null);
      await expect(service.getById(99)).rejects.toThrow(ProductNotFoundError);
    });

    it('throws GenericProductError on unexpected DB errors', async () => {
      repo.getById.mockRejectedValueOnce(new Error('timeout'));
      await expect(service.getById(1)).rejects.toThrow(GenericProductError);
    });
  });

  // ---------------------------------------------------------------------------
  describe('getAll', () => {
    it('returns a paginated response with plain product objects', async () => {
      repo.getAll.mockResolvedValueOnce({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        rows: [mockInstance(mockProductData) as any],
        count: 1,
      });
      const result = await service.getAll(20, 0);
      expect(result.count).toBe(1);
      expect(result.rows).toEqual([mockProductData]);
    });

    it('throws GenericProductError on unexpected DB errors', async () => {
      repo.getAll.mockRejectedValueOnce(new Error('timeout'));
      await expect(service.getAll(20, 0)).rejects.toThrow(GenericProductError);
    });
  });

  // ---------------------------------------------------------------------------
  describe('updateStock', () => {
    it('returns the updated product as a plain object', async () => {
      const updated = { ...mockProductData, stock: 99 };
      repo.updateStock.mockResolvedValueOnce(mockInstance(updated) as any);
      expect(await service.updateStock(1, 99)).toEqual(updated);
    });

    it('throws ProductNotFoundError when the repo returns null', async () => {
      repo.updateStock.mockResolvedValueOnce(null);
      await expect(service.updateStock(99, 5)).rejects.toThrow(
        ProductNotFoundError,
      );
    });

    it('throws GenericProductError on unexpected DB errors', async () => {
      repo.updateStock.mockRejectedValueOnce(new Error('timeout'));
      await expect(service.updateStock(1, 5)).rejects.toThrow(
        GenericProductError,
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('delete', () => {
    it('returns true when the product is successfully deleted', async () => {
      repo.delete.mockResolvedValueOnce(true);
      expect(await service.delete(1)).toBe(true);
    });

    it('throws ProductNotFoundError when the repo reports no rows deleted', async () => {
      repo.delete.mockResolvedValueOnce(false);
      await expect(service.delete(99)).rejects.toThrow(ProductNotFoundError);
    });

    it('throws GenericProductError on unexpected DB errors', async () => {
      repo.delete.mockRejectedValueOnce(new Error('timeout'));
      await expect(service.delete(1)).rejects.toThrow(GenericProductError);
    });
  });
});
