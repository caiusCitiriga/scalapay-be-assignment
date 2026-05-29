import { ApiProperty } from '@nestjs/swagger';
import { IsDecimal, IsInt, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Blue T-Shirt' })
  @IsString()
  declare name: string;

  @ApiProperty({
    example: 'SKU-BLUE-TSHIRT-001',
    description: 'Unique product token / SKU',
  })
  @IsString()
  declare productToken: string;

  @ApiProperty({
    example: '29.990',
    description:
      'Decimal price with 1–3 decimal digits (e.g. "9.9" or "199.990")',
  })
  @IsDecimal({ decimal_digits: '1,3' })
  declare price: string;

  @ApiProperty({
    example: 100,
    description: 'Initial stock quantity, must be >= 0',
  })
  @Min(0)
  @IsInt()
  declare stock: number;
}
