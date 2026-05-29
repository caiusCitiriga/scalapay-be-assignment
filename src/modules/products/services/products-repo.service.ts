import { InjectModel } from '@nestjs/sequelize';

import { IProduct, Product } from '../models/product.model';
import { Injectable } from '@nestjs/common';
import { Pagination } from 'src/core/models/pagination.model';

@Injectable()
export class ProductsRepoService {
  constructor(
    @InjectModel(Product)
    private readonly productModel: typeof Product,
  ) {}

  async createNew(product: Omit<IProduct, 'id'>) {
    return this.productModel.create(product);
  }

  async delete(id: number) {
    const result = await this.productModel.destroy({ where: { id: id } });
    return !!result;
  }

  async getById(id: number) {
    return this.productModel.findByPk(id);
  }

  async updateStock(id: number, newStock: number) {
    await this.productModel.update({ stock: newStock }, { where: { id: id } });
    return this.getById(id);
  }

  async getAll(pagination: Pagination) {
    const result = await this.productModel.findAndCountAll({
      limit: pagination.limit,
      offset: pagination.offset,
    });

    return result;
  }
}
