import {
  Body,
  Get,
  Post,
  Controller,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiInternalServerErrorResponse,
} from '@nestjs/swagger';

import { AuthService } from './services/auth/auth.service';
import { SignInDto } from './dto/sign-in.dto';
import { Public } from 'src/core/decorators/public-route.decorator';
import { ReqUser } from 'src/core/decorators/user.decorator';
import type { IUser } from './models/user.model';
import {
  InvalidCredentialsError,
  UserNotFoundError,
} from './errors/auth.errors';
import {
  ApiStringBaseResponseDto,
  ApiNumberBaseResponseDto,
} from 'src/core/base/base-response.model';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('token')
  @ApiOperation({
    summary: 'Sign in with credentials and receive a JWT bearer token',
  })
  @ApiStringBaseResponseDto()
  @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
  @ApiInternalServerErrorResponse({ description: 'Unexpected error' })
  async signIn(@Body() dto: SignInDto) {
    try {
      return await this.auth.signIn(dto.username, dto.password);
    } catch (err) {
      if (
        err instanceof UserNotFoundError ||
        err instanceof InvalidCredentialsError
      ) {
        throw new UnauthorizedException('Invalid credentials');
      }

      throw new InternalServerErrorException();
    }
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Returns the authenticated user ID',
  })
  @ApiNumberBaseResponseDto()
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  getUserInfo(@ReqUser() user: { sub: number }) {
    return user.sub;
  }
}
