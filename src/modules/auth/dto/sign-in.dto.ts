import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class SignInDto {
  @ApiProperty({ example: 'scalapay_test' })
  @IsString()
  declare username: string;

  @ApiProperty({ example: 'scalapay_test' })
  @IsString()
  declare password: string;
}
