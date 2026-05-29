/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from '../src/modules/auth/auth.controller';
import { AuthService } from '../src/modules/auth/services/auth/auth.service';
import { UsersRepoService } from '../src/modules/auth/services/users-repo/users-repo.service';
import { JwtAuthGuard } from '../src/modules/auth/guards/jwt-auth.guard';
import { AuthUtils } from '../src/modules/auth/utils/auth.utils';

import { ProductsController } from '../src/modules/products/products.controller';
import { ProductsService } from '../src/modules/products/services/products.service';
import { ProductsRepoService } from '../src/modules/products/services/products-repo.service';

import { BaseResponseInterceptor } from '../src/core/interceptors/base-response.interceptor';

// Boots the full auth + products stack with mocked repo services so no live
// database is required. Tests the complete request/response cycle including
// JWT authentication, ValidationPipe, guards and the response interceptor.

const JWT_SECRET = 'e2e-test-secret';

const mockProductData = {
  id: 1,
  name: 'Widget',
  productToken: 'WGT-001',
  price: '19.99',
  stock: 50,
};

function mockInstance(data: typeof mockProductData) {
  return { toJSON: jest.fn().mockReturnValue(data) };
}

describe('Products (e2e happy paths)', () => {
  let app: INestApplication;
  let jwtToken: string;

  let usersRepo: { getByUsername: jest.Mock; create: jest.Mock };
  let productsRepo: {
    createNew: jest.Mock;
    getById: jest.Mock;
    getAll: jest.Mock;
    updateStock: jest.Mock;
    delete: jest.Mock;
  };

  beforeAll(async () => {
    // Pre-compute a real bcrypt hash so AuthService.signIn validates correctly.
    const salt = await AuthUtils.generateSalt();
    const password = await AuthUtils.hashPassword('testpass', salt);
    const mockUser = { id: 1, username: 'testuser', salt, password };

    // Env vars consumed by Config getters at runtime.
    process.env.JWT_SECRET = JWT_SECRET;
    process.env.TEST_USERNAME = 'testuser';
    process.env.TEST_PASSWORD = 'testpass';
    // Allow supertest requests that carry no Origin header.
    process.env.GATEWAY_ACCEPT_UNKNOWN_ORIGINS = 'true';

    usersRepo = {
      getByUsername: jest.fn().mockResolvedValue(mockUser),
      create: jest.fn().mockResolvedValue(undefined),
    };
    productsRepo = {
      createNew: jest.fn(),
      getById: jest.fn(),
      getAll: jest.fn(),
      updateStock: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          global: true,
          secret: JWT_SECRET,
          signOptions: { expiresIn: '1h' },
        }),
      ],
      controllers: [AuthController, ProductsController],
      providers: [
        AuthService,
        ProductsService,
        { provide: UsersRepoService, useValue: usersRepo },
        { provide: ProductsRepoService, useValue: productsRepo },
        { provide: APP_INTERCEPTOR, useClass: BaseResponseInterceptor },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
      ],
    }).compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    await app.init();

    // Drain the fire-and-forget checkTestUserPresence() from AuthService ctor.
    await new Promise<void>((resolve) => setImmediate(resolve));

    // Obtain a real JWT for all subsequent authenticated requests.
    const { body } = await request(app.getHttpServer())
      .post('/api/auth/token')
      .send({ username: 'testuser', password: 'testpass' })
      .expect(201);

    jwtToken = body.data as string;
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/auth/token → returns a signed JWT string', () => {
    expect(typeof jwtToken).toBe('string');
    expect(jwtToken.split('.')).toHaveLength(3); // valid JWT has 3 segments
  });

  it('GET /api/products/all → returns a paginated list (authenticated)', async () => {
    productsRepo.getAll.mockResolvedValueOnce({
      rows: [mockInstance(mockProductData)],
      count: 1,
    });

    const { body } = await request(app.getHttpServer())
      .get('/api/products/all')
      .set('Authorization', `Bearer ${jwtToken}`)
      .expect(200);

    expect(body.statusCode).toBe(200);
    expect(body.data.count).toBe(1);
    expect(body.data.rows[0]).toEqual(mockProductData);
  });

  it('POST /api/products → creates and returns the new product (authenticated)', async () => {
    productsRepo.createNew.mockResolvedValueOnce(mockInstance(mockProductData));

    const { body } = await request(app.getHttpServer())
      .post('/api/products')
      .set('Authorization', `Bearer ${jwtToken}`)
      .send({
        name: 'Widget',
        productToken: 'WGT-001',
        price: '19.99',
        stock: 50,
      })
      .expect(201);

    expect(body.statusCode).toBe(201);
    expect(body.data).toEqual(mockProductData);
  });

  it('GET /api/products/:id → returns the product by id (authenticated)', async () => {
    productsRepo.getById.mockResolvedValueOnce(mockInstance(mockProductData));

    const { body } = await request(app.getHttpServer())
      .get('/api/products/1')
      .set('Authorization', `Bearer ${jwtToken}`)
      .expect(200);

    expect(body.statusCode).toBe(200);
    expect(body.data).toEqual(mockProductData);
  });

  it('PATCH /api/products/:id → updates stock and returns the updated product (authenticated)', async () => {
    const updated = { ...mockProductData, stock: 99 };
    productsRepo.updateStock.mockResolvedValueOnce(mockInstance(updated));

    const { body } = await request(app.getHttpServer())
      .patch('/api/products/1')
      .set('Authorization', `Bearer ${jwtToken}`)
      .send({ stock: 99 })
      .expect(200);

    expect(body.statusCode).toBe(200);
    expect(body.data.stock).toBe(99);
  });

  it('DELETE /api/products/:id → deletes the product and returns true (authenticated)', async () => {
    productsRepo.delete.mockResolvedValueOnce(true);

    const { body } = await request(app.getHttpServer())
      .delete('/api/products/1')
      .set('Authorization', `Bearer ${jwtToken}`)
      .expect(200);

    expect(body.statusCode).toBe(200);
    expect(body.data).toBe(true);
  });

  it('GET /api/products/all → returns 403 when no JWT is provided', async () => {
    await request(app.getHttpServer()).get('/api/products/all').expect(403);
  });
});
