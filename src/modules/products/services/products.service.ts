import { Injectable, Logger } from '@nestjs/common';
import { ProductsRepoService } from './products-repo.service';
import { Pagination } from 'src/core/models/pagination.model';
import { CreateProductDto } from '../dtos/create-product.dto';
import {
  GenericProductError,
  ProductNotFoundError,
  DuplicatedProductError,
} from '../errors/products.errors';
import { ErrorUtils } from 'src/core/utils/error.utils';
import { IProduct, Product } from '../models/product.model';
import { IPaginatedResponse } from 'src/core/models/paginated-response.model';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(private readonly productsRepo: ProductsRepoService) {}

  async createNew(dto: CreateProductDto): Promise<IProduct> {
    try {
      const product = await this.productsRepo.createNew(dto);
      return product.toJSON();
    } catch (err) {
      if (
        err instanceof Error &&
        err.name === 'SequelizeUniqueConstraintError'
      ) {
        throw new DuplicatedProductError();
      } else {
        this.logger.warn(`Unhandled product creation error`, err);
        throw new GenericProductError();
      }
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      const result = await this.productsRepo.delete(id);
      if (!result) {
        throw new ProductNotFoundError(id);
      }

      return true;
    } catch (err) {
      if (err instanceof ProductNotFoundError) {
        throw err;
      }

      this.logger.error(
        `Error while deleting product "${id}": ${ErrorUtils.getMessageError(err)}`,
      );

      throw new GenericProductError();
    }
  }

  async getAll(
    limit: number,
    offset: number,
  ): Promise<IPaginatedResponse<IProduct>> {
    let products: IPaginatedResponse<Product>;

    try {
      products = await this.productsRepo.getAll(
        Pagination.Custom(limit, offset),
      );
    } catch (err) {
      this.logger.error(
        `Error reading products from DB: ${ErrorUtils.getMessageError(err)}`,
      );

      throw new GenericProductError();
    }

    return {
      count: products.count,
      rows: products.rows.map((product) => product.toJSON<IProduct>()),
    };
  }

  async getById(id: number): Promise<IProduct> {
    let product: Product | null;

    try {
      product = await this.productsRepo.getById(id);
    } catch (err) {
      this.logger.error(
        `Error reading product by id from DB: ${ErrorUtils.getMessageError(err)}`,
      );

      throw new GenericProductError();
    }

    if (!product) {
      throw new ProductNotFoundError(id);
    }

    return product.toJSON<IProduct>();
  }

  async updateStock(id: number, newStock: number): Promise<IProduct> {
    let product: Product | null;

    try {
      product = await this.productsRepo.updateStock(id, newStock);
    } catch (err) {
      this.logger.error(
        `Error updating product "${id}" stock to "${newStock}": ${ErrorUtils.getMessageError(err)}`,
      );

      throw new GenericProductError();
    }

    if (!product) {
      throw new ProductNotFoundError(id);
    }

    return product.toJSON<IProduct>();
  }
}
