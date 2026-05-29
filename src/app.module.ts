import { Module } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { SequelizeModule } from '@nestjs/sequelize';
import { Product } from './modules/products/models/product.model';
import { ProductsModule } from './modules/products/products.module';
import { Config } from './core/config/config';
import { AuthModule } from './modules/auth/auth.module';
import { APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { BaseResponseInterceptor } from './core/interceptors/base-response.interceptor';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),
    SequelizeModule.forRoot({
      dialect: 'mysql',
      synchronize: true,
      autoLoadModels: true,

      host: Config.DB_HOST,
      port: +Config.DB_PORT,
      database: Config.DB_NAME,
      username: Config.DB_USERNAME,
      password: Config.DB_PASSWORD,

      models: [Product],
      logging: false,
    }),

    AuthModule,
    ProductsModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: BaseResponseInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
