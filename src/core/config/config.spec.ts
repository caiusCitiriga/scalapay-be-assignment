import { Config } from './config';

describe('Config', () => {
  const saved = { ...process.env };

  afterEach(() => {
    // Restore only the keys we touch so other tests are not affected.
    const keys = [
      'GATEWAY_ACCEPT_UNKNOWN_ORIGINS',
      'GATEWAY_ALLOWED_REST_ORIGINS',
      'ENABLE_SWAGGER',
      'GATEWAY_PORT',
      'TEST_USERNAME',
      'TEST_PASSWORD',
      'JWT_SECRET',
      'DB_HOST',
      'DB_PORT',
      'DB_NAME',
      'DB_USERNAME',
      'DB_PASSWORD',
    ];
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  });

  // ---------------------------------------------------------------------------
  describe('GATEWAY_ACCEPT_UNKNOWN_ORIGINS', () => {
    it('returns true when the env var is "true"', () => {
      process.env.GATEWAY_ACCEPT_UNKNOWN_ORIGINS = 'true';
      expect(Config.GATEWAY_ACCEPT_UNKNOWN_ORIGINS).toBe(true);
    });

    it('returns false when the env var is any value other than "true"', () => {
      process.env.GATEWAY_ACCEPT_UNKNOWN_ORIGINS = 'false';
      expect(Config.GATEWAY_ACCEPT_UNKNOWN_ORIGINS).toBe(false);
    });

    it('throws when the env var is missing', () => {
      delete process.env.GATEWAY_ACCEPT_UNKNOWN_ORIGINS;
      expect(() => Config.GATEWAY_ACCEPT_UNKNOWN_ORIGINS).toThrow(
        'Missing env config GATEWAY_ACCEPT_UNKNOWN_ORIGINS',
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('GATEWAY_ALLOWED_REST_ORIGINS', () => {
    it('splits and trims comma-separated origins', () => {
      process.env.GATEWAY_ALLOWED_REST_ORIGINS =
        'http://a.com , http://b.com, http://c.com';
      expect(Config.GATEWAY_ALLOWED_REST_ORIGINS).toEqual([
        'http://a.com',
        'http://b.com',
        'http://c.com',
      ]);
    });

    it('throws when the env var is missing', () => {
      delete process.env.GATEWAY_ALLOWED_REST_ORIGINS;
      expect(() => Config.GATEWAY_ALLOWED_REST_ORIGINS).toThrow(
        'Missing env config GATEWAY_ALLOWED_REST_ORIGINS',
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('ENABLE_SWAGGER', () => {
    it('returns true when the env var is "true"', () => {
      process.env.ENABLE_SWAGGER = 'true';
      expect(Config.ENABLE_SWAGGER).toBe(true);
    });

    it('returns false when the env var is not "true"', () => {
      process.env.ENABLE_SWAGGER = '0';
      expect(Config.ENABLE_SWAGGER).toBe(false);
    });

    it('throws when the env var is missing', () => {
      delete process.env.ENABLE_SWAGGER;
      expect(() => Config.ENABLE_SWAGGER).toThrow(
        'Missing env config ENABLE_SWAGGER',
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('GATEWAY_PORT', () => {
    it('returns the port as a number', () => {
      process.env.GATEWAY_PORT = '3000';
      expect(Config.GATEWAY_PORT).toBe(3000);
    });

    it('throws when the value is not a valid number', () => {
      process.env.GATEWAY_PORT = 'not-a-port';
      expect(() => Config.GATEWAY_PORT).toThrow('INVALID "GATEWAY_PORT"');
    });

    it('throws when the env var is missing', () => {
      delete process.env.GATEWAY_PORT;
      expect(() => Config.GATEWAY_PORT).toThrow(
        'Missing env config GATEWAY_PORT',
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('TEST_USERNAME', () => {
    it('returns the username string', () => {
      process.env.TEST_USERNAME = 'admin';
      expect(Config.TEST_USERNAME).toBe('admin');
    });

    it('throws when the env var is missing', () => {
      delete process.env.TEST_USERNAME;
      expect(() => Config.TEST_USERNAME).toThrow(
        'Missing env config TEST_USERNAME',
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('TEST_PASSWORD', () => {
    it('returns the password string', () => {
      process.env.TEST_PASSWORD = 's3cr3t';
      expect(Config.TEST_PASSWORD).toBe('s3cr3t');
    });

    it('throws when the env var is missing', () => {
      delete process.env.TEST_PASSWORD;
      expect(() => Config.TEST_PASSWORD).toThrow(
        'Missing env config TEST_PASSWORD',
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('JWT_SECRET', () => {
    it('returns the secret string', () => {
      process.env.JWT_SECRET = 'my-super-secret';
      expect(Config.JWT_SECRET).toBe('my-super-secret');
    });

    it('throws when the env var is missing', () => {
      delete process.env.JWT_SECRET;
      expect(() => Config.JWT_SECRET).toThrow(
        'Missing env config JWT_SECRET',
      );
    });
  });

  // ---------------------------------------------------------------------------
  describe('DB getters (ensureExistence via getConfig)', () => {
    it('DB_HOST returns the value when set', () => {
      process.env.DB_HOST = 'localhost';
      expect(Config.DB_HOST).toBe('localhost');
    });

    it('DB_HOST throws when the env var is missing', () => {
      delete process.env.DB_HOST;
      expect(() => Config.DB_HOST).toThrow('Missing env config DB_HOST');
    });

    it('DB_PORT returns the value when set', () => {
      process.env.DB_PORT = '3306';
      expect(Config.DB_PORT).toBe('3306');
    });

    it('DB_NAME returns the value when set', () => {
      process.env.DB_NAME = 'mydb';
      expect(Config.DB_NAME).toBe('mydb');
    });

    it('DB_USERNAME returns the value when set', () => {
      process.env.DB_USERNAME = 'root';
      expect(Config.DB_USERNAME).toBe('root');
    });

    it('DB_PASSWORD returns the value when set', () => {
      process.env.DB_PASSWORD = 'password';
      expect(Config.DB_PASSWORD).toBe('password');
    });
  });
});
