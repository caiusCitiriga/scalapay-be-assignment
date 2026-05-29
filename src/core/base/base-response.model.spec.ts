import {
  ApiBaseResponseDto,
  ApiListBaseResponseDto,
  ApiPrimitiveListBaseResponseDto,
  ApiBooleanBaseResponseDto,
  ApiStringBaseResponseDto,
} from './base-response.model';

class SampleModel {}

describe('base-response.model decorator factories', () => {
  it('ApiBaseResponseDto returns a decorator function', () => {
    expect(typeof ApiBaseResponseDto(SampleModel)).toBe('function');
  });

  it('ApiListBaseResponseDto returns a decorator function', () => {
    expect(typeof ApiListBaseResponseDto(SampleModel)).toBe('function');
  });

  it('ApiPrimitiveListBaseResponseDto returns a decorator function for string', () => {
    expect(typeof ApiPrimitiveListBaseResponseDto('string')).toBe('function');
  });

  it('ApiPrimitiveListBaseResponseDto returns a decorator function for number', () => {
    expect(typeof ApiPrimitiveListBaseResponseDto('number')).toBe('function');
  });

  it('ApiPrimitiveListBaseResponseDto returns a decorator function for boolean', () => {
    expect(typeof ApiPrimitiveListBaseResponseDto('boolean')).toBe('function');
  });

  it('ApiBooleanBaseResponseDto returns a decorator function', () => {
    expect(typeof ApiBooleanBaseResponseDto()).toBe('function');
  });

  it('ApiStringBaseResponseDto returns a decorator function', () => {
    expect(typeof ApiStringBaseResponseDto()).toBe('function');
  });
});
