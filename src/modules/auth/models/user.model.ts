import { Column, DataType, Model, Table } from 'sequelize-typescript';

export interface IUser {
  id?: number;
  username: string;
  salt: string;
  password: string;
}

@Table
export class User extends Model implements IUser {
  @Column({ primaryKey: true, type: DataType.INTEGER, autoIncrement: true })
  declare id: number;

  @Column({})
  declare username: string;

  @Column({})
  declare salt: string;

  @Column({})
  declare password: string;
}
