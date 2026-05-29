import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from './products.controller';
import { ProductsService } from './services/products.service';
import {
  DuplicatedProductError,
  GenericProductError,
  ProductNotFoundError,
} from './errors/products.errors';
import { PaginationQuery } from 'src/core/models/pagination.model';
import { IProduct } from './models/product.model';

const mockProduct: IProduct = {
  id: 1,
  name: 'Widget',
  productToken: 'WGT-001',
  price: '19.99',
  stock: 50,
};

describe('ProductsController', () => {
  let controller: ProductsController;
  let service: jest.Mocked<ProductsService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ProductsService,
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

    controller = module.get(ProductsController);
    service = module.get(ProductsService);
  });

  // ---------------------------------------------------------------------------
  describe('getAllProducts', () => {
    it('returns the paginated product list from the service', async () => {
      const paginated = { rows: [mockProduct], count: 1 };
      service.getAll.mockResolvedValueOnce(paginated);
      expect(await controller.getAllProducts(new PaginationQuery())).toEqual(
        paginated,
      );
    });

    it('throws InternalServerErrorException when the service throws', async () => {
      service.getAll.mockRejectedValueOnce(new GenericProductError());
      await expect(
        controller.getAllProducts(new PaginationQuery()),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  // ---------------------------------------------------------------------------
  describe('getProductById', () => {
    it('returns the product when found', async () => {
      service.getById.mockResolvedValueOnce(mockProduct);
      expect(await controller.getProductById(1)).toEqual(mockProduct);
    });

    it('throws NotFoundException when the product does not exist', async () => {
      service.getById.mockRejectedValueOnce(new ProductNotFoundError(99));
      await expect(controller.getProductById(99)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws InternalServerErrorException on generic errors', async () => {
      service.getById.mockRejectedValueOnce(new GenericProductError());
      await expect(controller.getProductById(1)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('createProduct', () => {
    const dto = {
      name: 'Widget',
      productToken: 'WGT-001',
      price: '19.99',
      stock: 50,
    };

    it('returns the newly created product', async () => {
      service.createNew.mockResolvedValueOnce(mockProduct);
      expect(await controller.createProduct(dto as any)).toEqual(mockProduct);
    });

    it('throws BadRequestException on a duplicate productToken', async () => {
      service.createNew.mockRejectedValueOnce(new DuplicatedProductError());
      await expect(controller.createProduct(dto as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws InternalServerErrorException on generic errors', async () => {
      service.createNew.mockRejectedValueOnce(new GenericProductError());
      await expect(controller.createProduct(dto as any)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('updateProductStock', () => {
    const dto = { stock: 100 };

    it('returns the updated product', async () => {
      const updated = { ...mockProduct, stock: 100 };
      service.updateStock.mockResolvedValueOnce(updated);
      expect(await controller.updateProductStock(1, dto as any)).toEqual(
        updated,
      );
    });

    it('throws NotFoundException when the product does not exist', async () => {
      service.updateStock.mockRejectedValueOnce(new ProductNotFoundError(1));
      await expect(
        controller.updateProductStock(99, dto as any),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws InternalServerErrorException on generic errors', async () => {
      service.updateStock.mockRejectedValueOnce(new GenericProductError());
      await expect(
        controller.updateProductStock(1, dto as any),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  // ---------------------------------------------------------------------------
  describe('deleteProduct', () => {
    it('returns true when the product is deleted', async () => {
      service.delete.mockResolvedValueOnce(true);
      expect(await controller.deleteProduct(1)).toBe(true);
    });

    it('throws NotFoundException when the product does not exist', async () => {
      service.delete.mockRejectedValueOnce(new ProductNotFoundError(1));
      await expect(controller.deleteProduct(99)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws InternalServerErrorException on generic errors', async () => {
      service.delete.mockRejectedValueOnce(new GenericProductError());
      await expect(controller.deleteProduct(1)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });
});
