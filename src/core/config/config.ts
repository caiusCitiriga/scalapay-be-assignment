import 'dotenv/config';

export class Config {
  static get GATEWAY_ACCEPT_UNKNOWN_ORIGINS(): boolean {
    this.ensureConfigExistenceOrThrow('GATEWAY_ACCEPT_UNKNOWN_ORIGINS');
    return this.getConfig('GATEWAY_ACCEPT_UNKNOWN_ORIGINS') === 'true';
  }

  static get GATEWAY_ALLOWED_REST_ORIGINS(): string[] {
    this.ensureConfigExistenceOrThrow('GATEWAY_ALLOWED_REST_ORIGINS');
    return this.getConfig('GATEWAY_ALLOWED_REST_ORIGINS')
      .split(',')
      .map((i) => i.trim())
      .filter((i) => !!i && !!i.length);
  }

  static get ENABLE_SWAGGER(): boolean {
    this.ensureConfigExistenceOrThrow('ENABLE_SWAGGER');
    return this.getConfig('ENABLE_SWAGGER') === 'true';
  }

  static get GATEWAY_PORT(): number {
    this.ensureConfigExistenceOrThrow('GATEWAY_PORT');
    const rawPort = this.getConfig('GATEWAY_PORT');
    if (isNaN(+rawPort)) {
      throw new Error('INVALID "GATEWAY_PORT": ' + rawPort);
    }

    return +this.getConfig('GATEWAY_PORT');
  }

  static get TEST_USERNAME(): string {
    this.ensureConfigExistenceOrThrow('TEST_USERNAME');
    return this.getConfig('TEST_USERNAME');
  }

  static get TEST_PASSWORD(): string {
    this.ensureConfigExistenceOrThrow('TEST_PASSWORD');
    return this.getConfig('TEST_PASSWORD');
  }

  static get JWT_SECRET(): string {
    this.ensureConfigExistenceOrThrow('JWT_SECRET');
    return this.getConfig('JWT_SECRET');
  }

  static get DB_HOST() {
    return this.getConfig('DB_HOST', true);
  }

  static get DB_PORT() {
    return this.getConfig('DB_PORT', true);
  }

  static get DB_NAME() {
    return this.getConfig('DB_NAME', true);
  }

  static get DB_USERNAME() {
    return this.getConfig('DB_USERNAME', true);
  }

  static get DB_PASSWORD() {
    return this.getConfig('DB_PASSWORD', true);
  }

  private static ensureConfigExistenceOrThrow(config: string): void {
    if (process.env[config] === undefined || process.env[config] === null)
      throw new Error(`Missing env config ${config}. Please provide it`);
  }

  private static getConfig(config: string, ensureExistence = false): string {
    if (ensureExistence) this.ensureConfigExistenceOrThrow(config);
    return process.env[config]!;
  }
}
