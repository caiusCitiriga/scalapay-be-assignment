import { Pagination, PaginationQuery } from './pagination.model';

const DEFAULT_LIMIT = Pagination.Default().limit; // 20
const DEFAULT_OFFSET = Pagination.Default().offset; // 0

function makeQuery(limit?: unknown, offset?: unknown): PaginationQuery {
  const q = new PaginationQuery();
  q.limit = limit as number;
  q.offset = offset as number;
  return q;
}

describe('PaginationQuery', () => {
  // ---------------------------------------------------------------------------
  describe('sanitizeLimit', () => {
    it('returns the provided limit when it is a valid positive number', () => {
      const q = makeQuery(50);
      expect(PaginationQuery.sanitizeLimit(q)).toBe(50);
    });

    it('falls back to the default limit when limit is 0', () => {
      const q = makeQuery(0);
      expect(PaginationQuery.sanitizeLimit(q)).toBe(DEFAULT_LIMIT);
    });

    it('falls back to the default limit when limit is NaN', () => {
      const q = makeQuery(NaN);
      expect(PaginationQuery.sanitizeLimit(q)).toBe(DEFAULT_LIMIT);
    });

    it('falls back to the default limit when limit is Infinity', () => {
      const q = makeQuery(Infinity);
      expect(PaginationQuery.sanitizeLimit(q)).toBe(DEFAULT_LIMIT);
    });

    it('falls back to the default limit when limit is -Infinity', () => {
      const q = makeQuery(-Infinity);
      expect(PaginationQuery.sanitizeLimit(q)).toBe(DEFAULT_LIMIT);
    });

    it('falls back to the default limit when limit is undefined', () => {
      const q = makeQuery(undefined);
      expect(PaginationQuery.sanitizeLimit(q)).toBe(DEFAULT_LIMIT);
    });

    it('mutates the query object so its limit property matches the return value', () => {
      const q = makeQuery(NaN);
      const returned = PaginationQuery.sanitizeLimit(q);
      expect(q.limit).toBe(returned);
    });
  });

  // ---------------------------------------------------------------------------
  describe('sanitizeOffset', () => {
    it('returns the provided offset when it is a valid positive number', () => {
      const q = makeQuery(undefined, 40);
      expect(PaginationQuery.sanitizeOffset(q)).toBe(40);
    });

    it('returns 0 when offset is 0 (matches the default)', () => {
      const q = makeQuery(undefined, 0);
      expect(PaginationQuery.sanitizeOffset(q)).toBe(DEFAULT_OFFSET);
    });

    it('falls back to the default offset when offset is NaN', () => {
      const q = makeQuery(undefined, NaN);
      expect(PaginationQuery.sanitizeOffset(q)).toBe(DEFAULT_OFFSET);
    });

    it('falls back to the default offset when offset is Infinity', () => {
      const q = makeQuery(undefined, Infinity);
      expect(PaginationQuery.sanitizeOffset(q)).toBe(DEFAULT_OFFSET);
    });

    it('falls back to the default offset when offset is -Infinity', () => {
      const q = makeQuery(undefined, -Infinity);
      expect(PaginationQuery.sanitizeOffset(q)).toBe(DEFAULT_OFFSET);
    });

    it('falls back to the default offset when offset is undefined', () => {
      const q = makeQuery(undefined, undefined);
      expect(PaginationQuery.sanitizeOffset(q)).toBe(DEFAULT_OFFSET);
    });

    it('mutates the query object so its offset property matches the return value', () => {
      const q = makeQuery(undefined, NaN);
      const returned = PaginationQuery.sanitizeOffset(q);
      expect(q.offset).toBe(returned);
    });
  });
});
