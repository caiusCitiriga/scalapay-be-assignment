import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class UpdateProductDto {
  @ApiProperty({ example: 50, description: 'New stock quantity, must be >= 0' })
  @Min(0)
  @IsInt()
  declare stock: number;
}
