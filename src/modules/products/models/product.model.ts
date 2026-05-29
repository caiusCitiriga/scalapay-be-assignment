import { Column, DataType, Model, Table } from 'sequelize-typescript';

export interface IProduct {
  id: number;
  productToken: string;
  name: string;
  price: string;
  stock: number;
}

@Table
export class Product extends Model implements IProduct {
  @Column({ primaryKey: true, type: DataType.INTEGER, autoIncrement: true })
  declare id: number;

  @Column({ unique: true })
  declare productToken: string;

  @Column({})
  declare name: string;

  @Column({ type: DataType.DECIMAL })
  declare price: string;

  @Column({ type: DataType.INTEGER })
  declare stock: number;
}
