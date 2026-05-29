/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { BaseResponseInterceptor } from './base-response.interceptor';

function makeContext(statusCode: number, statusMessage = ''): ExecutionContext {
  return {
    switchToHttp: () => ({
      getResponse: () => ({ statusCode, statusMessage }),
    }),
  } as unknown as ExecutionContext;
}

function makeHandler(data: unknown): CallHandler {
  return { handle: () => of(data) };
}

describe('BaseResponseInterceptor', () => {
  let interceptor: BaseResponseInterceptor;

  beforeEach(() => {
    interceptor = new BaseResponseInterceptor();
  });

  it('wraps the response data in the base response envelope', async () => {
    const result = await lastValueFrom(
      interceptor.intercept(makeContext(200), makeHandler({ id: 1 })),
    );
    expect(result.data).toEqual({ id: 1 });
    expect(result.statusCode).toBe(200);
  });

  it('does not set message for 2xx responses', async () => {
    const result = await lastValueFrom(
      interceptor.intercept(makeContext(201), makeHandler('created')),
    );
    expect(result.message).toBeUndefined();
  });

  it('includes statusMessage for 3xx responses', async () => {
    const result = await lastValueFrom(
      interceptor.intercept(
        makeContext(301, 'Moved Permanently'),
        makeHandler(null),
      ),
    );
    expect(result.message).toBe('Moved Permanently');
  });

  it('includes statusMessage for 5xx error responses', async () => {
    const result = await lastValueFrom(
      interceptor.intercept(
        makeContext(500, 'Internal Server Error'),
        makeHandler(null),
      ),
    );
    expect(result.message).toBe('Internal Server Error');
  });
});
