import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

import { Product } from './models/product.model';

import { ProductsService } from './services/products.service';
import { ProductsRepoService } from './services/products-repo.service';
import { ProductsController } from './products.controller';

@Module({
  imports: [SequelizeModule.forFeature([Product])],
  controllers: [ProductsController],
  providers: [ProductsService, ProductsRepoService],
})
export class ProductsModule {}
