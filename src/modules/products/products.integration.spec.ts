/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';

import { ProductsController } from './products.controller';
import { ProductsService } from './services/products.service';
import { ProductsRepoService } from './services/products-repo.service';
import { BaseResponseInterceptor } from 'src/core/interceptors/base-response.interceptor';
import { IProduct } from './models/product.model';

// Mirrors the real app bootstrap (main.ts) without a live DB or auth guard.
// Tests the full HTTP layer: routing, ValidationPipe, ParseIntPipe,
// ProductsService business logic, and BaseResponseInterceptor envelope.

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

describe('Products (integration)', () => {
  let app: INestApplication;
  let repo: {
    createNew: jest.Mock;
    getById: jest.Mock;
    getAll: jest.Mock;
    updateStock: jest.Mock;
    delete: jest.Mock;
  };

  beforeEach(async () => {
    repo = {
      createNew: jest.fn(),
      getById: jest.fn(),
      getAll: jest.fn(),
      updateStock: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        ProductsService,
        { provide: ProductsRepoService, useValue: repo },
        { provide: APP_INTERCEPTOR, useClass: BaseResponseInterceptor },
      ],
    }).compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  // ---------------------------------------------------------------------------
  describe('GET /api/products/all', () => {
    it('returns 200 with the product list wrapped in the base envelope', async () => {
      repo.getAll.mockResolvedValueOnce({
        rows: [mockInstance(mockProductData)],
        count: 1,
      });

      const { body } = await request(app.getHttpServer())
        .get('/api/products/all')
        .expect(200);

      expect(body.statusCode).toBe(200);
      expect(body.data.count).toBe(1);
      expect(body.data.rows[0]).toEqual(mockProductData);
    });

    it('passes limit and offset query params to the repo', async () => {
      repo.getAll.mockResolvedValueOnce({ rows: [], count: 0 });

      await request(app.getHttpServer())
        .get('/api/products/all?limit=5&offset=10')
        .expect(200);

      const pagination = repo.getAll.mock.calls[0][0];
      expect(pagination.limit).toBe(5);
      expect(pagination.offset).toBe(10);
    });

    it('falls back to default pagination when params are omitted', async () => {
      repo.getAll.mockResolvedValueOnce({ rows: [], count: 0 });

      await request(app.getHttpServer()).get('/api/products/all').expect(200);

      const pagination = repo.getAll.mock.calls[0][0];
      expect(pagination.limit).toBe(20);
      expect(pagination.offset).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  describe('GET /api/products/:id', () => {
    it('returns 200 with the product wrapped in the base envelope', async () => {
      repo.getById.mockResolvedValueOnce(mockInstance(mockProductData));

      const { body } = await request(app.getHttpServer())
        .get('/api/products/1')
        .expect(200);

      expect(body.statusCode).toBe(200);
      expect(body.data).toEqual(mockProductData);
    });

    it('returns 404 when the product does not exist', async () => {
      repo.getById.mockResolvedValueOnce(null);

      await request(app.getHttpServer()).get('/api/products/99').expect(404);
    });

    it('returns 400 when the id is not a valid integer', async () => {
      await request(app.getHttpServer())
        .get('/api/products/not-a-number')
        .expect(400);
    });
  });

  // ---------------------------------------------------------------------------
  describe('POST /api/products', () => {
    const validBody = {
      name: 'Widget',
      productToken: 'WGT-001',
      price: '19.99',
      stock: 50,
    };

    it('returns 201 with the created product wrapped in the base envelope', async () => {
      repo.createNew.mockResolvedValueOnce(mockInstance(mockProductData));

      const { body } = await request(app.getHttpServer())
        .post('/api/products')
        .send(validBody)
        .expect(201);

      expect(body.statusCode).toBe(201);
      expect(body.data).toEqual(mockProductData);
    });

    it('returns 400 when required fields are missing', async () => {
      await request(app.getHttpServer())
        .post('/api/products')
        .send({})
        .expect(400);
    });

    it('returns 400 when price is not a valid decimal string', async () => {
      await request(app.getHttpServer())
        .post('/api/products')
        .send({ ...validBody, price: 'not-a-decimal' })
        .expect(400);
    });

    it('returns 400 when stock is negative', async () => {
      await request(app.getHttpServer())
        .post('/api/products')
        .send({ ...validBody, stock: -1 })
        .expect(400);
    });

    it('returns 400 when the productToken already exists', async () => {
      const err = Object.assign(new Error('unique constraint'), {
        name: 'SequelizeUniqueConstraintError',
      });
      repo.createNew.mockRejectedValueOnce(err);

      await request(app.getHttpServer())
        .post('/api/products')
        .send(validBody)
        .expect(400);
    });
  });

  // ---------------------------------------------------------------------------
  describe('PATCH /api/products/:id', () => {
    it('returns 200 with the updated product', async () => {
      const updated = { ...mockProductData, stock: 99 };
      repo.updateStock.mockResolvedValueOnce(mockInstance(updated));

      const { body } = await request(app.getHttpServer())
        .patch('/api/products/1')
        .send({ stock: 99 })
        .expect(200);

      expect(body.statusCode).toBe(200);
      expect(body.data.stock).toBe(99);
    });

    it('returns 404 when the product does not exist', async () => {
      repo.updateStock.mockResolvedValueOnce(null);

      await request(app.getHttpServer())
        .patch('/api/products/99')
        .send({ stock: 5 })
        .expect(404);
    });

    it('returns 400 when stock is missing from the request body', async () => {
      await request(app.getHttpServer())
        .patch('/api/products/1')
        .send({})
        .expect(400);
    });

    it('returns 400 when stock is negative', async () => {
      await request(app.getHttpServer())
        .patch('/api/products/1')
        .send({ stock: -5 })
        .expect(400);
    });
  });

  // ---------------------------------------------------------------------------
  describe('DELETE /api/products/:id', () => {
    it('returns 200 with true wrapped in the base envelope', async () => {
      repo.delete.mockResolvedValueOnce(true);

      const { body } = await request(app.getHttpServer())
        .delete('/api/products/1')
        .expect(200);

      expect(body.data).toBe(true);
      expect(body.statusCode).toBe(200);
    });

    it('returns 404 when the product does not exist', async () => {
      repo.delete.mockResolvedValueOnce(false);

      await request(app.getHttpServer()).delete('/api/products/99').expect(404);
    });

    it('returns 400 when the id is not a valid integer', async () => {
      await request(app.getHttpServer())
        .delete('/api/products/not-a-number')
        .expect(400);
    });
  });
});
