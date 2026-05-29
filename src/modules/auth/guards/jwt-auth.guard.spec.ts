import { ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { Config } from 'src/core/config/config';
import { JwtAuthGuard } from './jwt-auth.guard';

function makeContext(opts: {
  origin?: string;
  authHeader?: string;
}): ExecutionContext {
  const request = {
    headers: { authorization: opts.authHeader },
    get: (key: string) => (key === 'origin' ? opts.origin : undefined),
    user: undefined as unknown,
  };
  return {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => ({}),
    getClass: () => ({}),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let jwtService: { verifyAsync: jest.Mock; decode: jest.Mock };
  let reflector: { getAllAndOverride: jest.Mock };

  beforeEach(() => {
    jwtService = { verifyAsync: jest.fn(), decode: jest.fn() };
    reflector = { getAllAndOverride: jest.fn() };

    guard = new JwtAuthGuard(
      jwtService as unknown as JwtService,
      reflector as unknown as Reflector,
    );

    jest
      .spyOn(Config, 'GATEWAY_ACCEPT_UNKNOWN_ORIGINS', 'get')
      .mockReturnValue(true);
    jest
      .spyOn(Config, 'GATEWAY_ALLOWED_REST_ORIGINS', 'get')
      .mockReturnValue(['http://localhost:3000']);
  });

  afterEach(() => jest.restoreAllMocks());

  it('returns true for public routes without checking the token', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);
    expect(await guard.canActivate(makeContext({}))).toBe(true);
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('returns false when the Authorization header is missing', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    expect(
      await guard.canActivate(makeContext({ origin: 'http://localhost:3000' })),
    ).toBe(false);
  });

  it('returns false when the token fails verification', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    jwtService.verifyAsync.mockRejectedValueOnce(
      new Error('invalid signature'),
    );
    expect(
      await guard.canActivate(
        makeContext({
          origin: 'http://localhost:3000',
          authHeader: 'Bearer bad.token',
        }),
      ),
    ).toBe(false);
  });

  it('returns true and attaches the decoded user when the token is valid', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    jwtService.verifyAsync.mockResolvedValueOnce({});
    jwtService.decode.mockReturnValue({ sub: 1 });

    const ctx = makeContext({
      origin: 'http://localhost:3000',
      authHeader: 'Bearer valid.token',
    });
    expect(await guard.canActivate(ctx)).toBe(true);
    expect(jwtService.decode).toHaveBeenCalledWith('valid.token');
  });

  it('returns false when origin is not in the allowed list', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    jest
      .spyOn(Config, 'GATEWAY_ACCEPT_UNKNOWN_ORIGINS', 'get')
      .mockReturnValue(false);

    expect(
      await guard.canActivate(makeContext({ origin: 'http://evil.com' })),
    ).toBe(false);
  });

  it('returns false when there is no origin and unknown origins are not accepted', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    jest
      .spyOn(Config, 'GATEWAY_ACCEPT_UNKNOWN_ORIGINS', 'get')
      .mockReturnValue(false);

    expect(await guard.canActivate(makeContext({}))).toBe(false);
  });
});
