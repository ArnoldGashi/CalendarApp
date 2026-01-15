import { validateEmail, validatePassword } from '../utils/validators';

describe('validators', () => {
  describe('validateEmail', () => {
    it('should return true for valid email addresses', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@domain.co.uk')).toBe(true);
      expect(validateEmail('user+tag@example.com')).toBe(true);
    });

    it('should return false for invalid email addresses', () => {
      expect(validateEmail('invalid')).toBe(false);
      expect(validateEmail('invalid@')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('invalid@example')).toBe(false);
      expect(validateEmail('')).toBe(false);
    });

    it('should handle whitespace by trimming', () => {
      expect(validateEmail('  test@example.com  ')).toBe(true);
    });

    it('should be case insensitive', () => {
      expect(validateEmail('TEST@EXAMPLE.COM')).toBe(true);
    });
  });

  describe('validatePassword', () => {
    it('should return true for passwords meeting minimum length', () => {
      expect(validatePassword('1234')).toBe(true);
      expect(validatePassword('password')).toBe(true);
      expect(validatePassword('a'.repeat(10))).toBe(true);
    });

    it('should return false for passwords below minimum length', () => {
      expect(validatePassword('123')).toBe(false);
      expect(validatePassword('abc')).toBe(false);
      expect(validatePassword('')).toBe(false);
    });

    it('should respect custom minimum length', () => {
      expect(validatePassword('12345', 6)).toBe(false);
      expect(validatePassword('123456', 6)).toBe(true);
    });
  });
});
