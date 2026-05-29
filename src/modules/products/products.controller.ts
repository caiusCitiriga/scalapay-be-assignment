import {
  Get,
  Post,
  Body,
  Query,
  Param,
  Patch,
  Delete,
  Controller,
  ParseIntPipe,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
  ApiInternalServerErrorResponse,
} from '@nestjs/swagger';

import { PaginationQuery } from 'src/core/models/pagination.model';
import {
  ApiBaseResponseDto,
  ApiBooleanBaseResponseDto,
  ApiPaginatedBaseResponseDto,
} from 'src/core/base/base-response.model';

import { ProductsService } from './services/products.service';
import { CreateProductDto } from './dtos/create-product.dto';
import { UpdateProductDto } from './dtos/update-product.dto';
import { ProductResponseDto } from './dtos/product-response.dto';
import {
  ProductNotFoundError,
  DuplicatedProductError,
} from './errors/products.errors';

@ApiTags('Products')
@ApiBearerAuth()
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('all')
  @ApiOperation({ summary: 'Retrieve a paginated list of all products' })
  @ApiPaginatedBaseResponseDto(ProductResponseDto)
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  @ApiInternalServerErrorResponse({ description: 'Unexpected error' })
  async getAllProducts(
    @Query()
    pagination: PaginationQuery,
  ) {
    try {
      return await this.productsService.getAll(
        PaginationQuery.sanitizeLimit(pagination),
        PaginationQuery.sanitizeOffset(pagination),
      );
    } catch {
      throw new InternalServerErrorException();
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a single product by ID' })
  @ApiParam({ name: 'id', type: Number, description: 'Product ID' })
  @ApiBaseResponseDto(ProductResponseDto)
  @ApiNotFoundResponse({ description: 'Product not found' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  @ApiInternalServerErrorResponse({ description: 'Unexpected error' })
  async getProductById(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    try {
      return await this.productsService.getById(id);
    } catch (err) {
      if (err instanceof ProductNotFoundError) {
        throw new NotFoundException(err.message);
      }

      throw new InternalServerErrorException();
    }
  }

  @Post('')
  @ApiOperation({ summary: 'Create a new product' })
  @ApiBaseResponseDto(ProductResponseDto)
  @ApiBadRequestResponse({
    description: 'A product with the same productToken already exists',
  })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  @ApiInternalServerErrorResponse({ description: 'Unexpected error' })
  async createProduct(@Body() dto: CreateProductDto) {
    try {
      return await this.productsService.createNew(dto);
    } catch (err) {
      if (err instanceof DuplicatedProductError) {
        throw new BadRequestException(err.message);
      }

      throw new InternalServerErrorException();
    }
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update the stock quantity of a product' })
  @ApiParam({ name: 'id', type: Number, description: 'Product ID' })
  @ApiBaseResponseDto(ProductResponseDto)
  @ApiNotFoundResponse({ description: 'Product not found' })
  @ApiBadRequestResponse({ description: 'Invalid body payload' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  @ApiInternalServerErrorResponse({ description: 'Unexpected error' })
  async updateProductStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    try {
      return await this.productsService.updateStock(id, dto.stock);
    } catch (err) {
      if (err instanceof ProductNotFoundError) {
        throw new NotFoundException(err.message);
      }

      throw new InternalServerErrorException();
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product by ID' })
  @ApiParam({ name: 'id', type: Number, description: 'Product ID' })
  @ApiBooleanBaseResponseDto()
  @ApiNotFoundResponse({ description: 'Product not found' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  @ApiInternalServerErrorResponse({ description: 'Unexpected error' })
  async deleteProduct(@Param('id', ParseIntPipe) id: number) {
    try {
      return await this.productsService.delete(id);
    } catch (err) {
      if (err instanceof ProductNotFoundError) {
        throw new NotFoundException(err.message);
      }

      throw new InternalServerErrorException();
    }
  }
}
