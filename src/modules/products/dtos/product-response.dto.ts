import { ApiProperty } from '@nestjs/swagger';

export class ProductResponseDto {
  @ApiProperty({ example: 1, description: 'Unique product identifier' })
  declare id: number;

  @ApiProperty({
    example: 'SKU-BLUE-TSHIRT-001',
    description: 'Unique product token / SKU',
  })
  declare productToken: string;

  @ApiProperty({ example: 'Blue T-Shirt' })
  declare name: string;

  @ApiProperty({
    example: '29.990',
    description: 'Decimal price with 1–3 decimal digits',
  })
  declare price: string;

  @ApiProperty({ example: 100, description: 'Available stock units' })
  declare stock: number;
}
