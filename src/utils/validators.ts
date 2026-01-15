export function validateEmail(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function validatePassword(
  password: string,
  minLength: number = 4,
): boolean {
  return password.length >= minLength;
}
