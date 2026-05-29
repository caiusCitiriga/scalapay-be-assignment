import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, Min } from 'class-validator';

export class Pagination {
  constructor(
    private _limit = 20,
    private _offset = 0,
  ) {}

  static Default() {
    return new Pagination();
  }

  static Custom(limit: number, offset: number) {
    return new Pagination(limit, offset);
  }

  get limit() {
    return this._limit;
  }

  get offset() {
    return this._offset;
  }
}

export class PaginationQuery {
  @ApiPropertyOptional({
    example: 20,
    default: 20,
    description: 'Maximum number of items to return',
  })
  @IsOptional()
  @Min(0)
  @Type(() => Number)
  declare limit: number;

  @ApiPropertyOptional({
    example: 0,
    default: 0,
    description: 'Number of items to skip (zero-based)',
  })
  @IsOptional()
  @Min(0)
  @Type(() => Number)
  declare offset: number;

  static sanitizeLimit(pagination: PaginationQuery) {
    if (isNaN(+pagination.limit) || !isFinite(+pagination.limit)) {
      pagination.limit = Pagination.Default().limit;
    }

    pagination.limit = pagination.limit || Pagination.Default().limit;
    return pagination.limit;
  }

  static sanitizeOffset(pagination: PaginationQuery) {
    if (isNaN(+pagination.offset) || !isFinite(+pagination.offset)) {
      pagination.offset = Pagination.Default().offset;
    }

    pagination.offset = pagination.offset || Pagination.Default().offset;
    return pagination.offset;
  }
}
