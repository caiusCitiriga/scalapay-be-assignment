import { AuthUtils } from './auth.utils';

describe('AuthUtils', () => {
  describe('generateSalt', () => {
    it('returns a non-empty string', async () => {
      const salt = await AuthUtils.generateSalt();
      expect(typeof salt).toBe('string');
      expect(salt.length).toBeGreaterThan(0);
    });

    it('produces a different salt on each call', async () => {
      const [s1, s2] = await Promise.all([
        AuthUtils.generateSalt(),
        AuthUtils.generateSalt(),
      ]);
      expect(s1).not.toBe(s2);
    });
  });

  describe('hashPassword', () => {
    it('returns a string different from the original password', async () => {
      const salt = await AuthUtils.generateSalt();
      const hash = await AuthUtils.hashPassword('mypassword', salt);
      expect(typeof hash).toBe('string');
      expect(hash).not.toBe('mypassword');
    });

    it('produces the same hash for the same password and salt', async () => {
      const salt = await AuthUtils.generateSalt();
      const [h1, h2] = await Promise.all([
        AuthUtils.hashPassword('mypassword', salt),
        AuthUtils.hashPassword('mypassword', salt),
      ]);
      expect(h1).toBe(h2);
    });

    it('produces different hashes for different salts', async () => {
      const [s1, s2] = await Promise.all([
        AuthUtils.generateSalt(),
        AuthUtils.generateSalt(),
      ]);
      const [h1, h2] = await Promise.all([
        AuthUtils.hashPassword('mypassword', s1),
        AuthUtils.hashPassword('mypassword', s2),
      ]);
      expect(h1).not.toBe(h2);
    });
  });

  describe('isValidPassword', () => {
    it('returns true when the password matches the stored hash', async () => {
      const password = 'correct-horse';
      const salt = await AuthUtils.generateSalt();
      const hash = await AuthUtils.hashPassword(password, salt);
      expect(await AuthUtils.isValidPassword(password, salt, hash)).toBe(true);
    });

    it('returns false when the password does not match the stored hash', async () => {
      const salt = await AuthUtils.generateSalt();
      const hash = await AuthUtils.hashPassword('correct', salt);
      expect(await AuthUtils.isValidPassword('wrong', salt, hash)).toBe(false);
    });
  });
});
