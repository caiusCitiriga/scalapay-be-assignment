import { ExecutionContext } from '@nestjs/common';

// Capture the factory passed to createParamDecorator before the module loads.
let capturedFactory: (data: unknown, ctx: ExecutionContext) => unknown;

jest.mock('@nestjs/common', () => {
  const actual =
    jest.requireActual<typeof import('@nestjs/common')>('@nestjs/common');
  return {
    ...actual,
    createParamDecorator: (
      fn: (data: unknown, ctx: ExecutionContext) => unknown,
    ) => {
      capturedFactory = fn;
      return actual.createParamDecorator(fn);
    },
  };
});

// Import AFTER jest.mock so the hoisted mock is in place.
import './user.decorator';

describe('ReqUser decorator', () => {
  it('extracts the user object from the HTTP request', () => {
    const mockUser = { id: 42, username: 'alice', salt: 's', password: 'h' };
    const ctx = {
      switchToHttp: () => ({
        getRequest: () => ({ user: mockUser }),
      }),
    } as unknown as ExecutionContext;

    expect(capturedFactory(undefined, ctx)).toBe(mockUser);
  });
});
