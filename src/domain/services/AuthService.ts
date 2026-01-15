import { StateTree } from '../models/StateTree';
import { StateTreeRepository } from '../storage/StateTreeRepository';
import { validateEmail, validatePassword } from '../../utils/validators';

const nowISO = () => new Date().toISOString();
const generateToken = () => `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
const generateUserId = () => `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export class AuthService {
  static async signUp(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    const trimmedEmail = email.trim().toLowerCase();

    if (!validateEmail(trimmedEmail)) {
      return { success: false, error: 'Invalid email address' };
    }

    if (!validatePassword(password)) {
      return { success: false, error: 'Password must be at least 4 characters' };
    }

    const tree = await StateTreeRepository.getTree();

    const existingUser = Object.values(tree.users.byId).find((u) => u.email === trimmedEmail);
    if (existingUser) {
      return { success: false, error: 'User already exists' };
    }

    const userId = generateUserId();
    const token = generateToken();

    await StateTreeRepository.updateTree((current) => ({
      ...current,
      updatedAtISO: nowISO(),
      auth: {
        status: 'signed_in',
        token,
        lastLoginAt: nowISO(),
        biometricsEnabled: current.auth.biometricsEnabled,
      },
      users: {
        ...current.users,
        byId: {
          ...current.users.byId,
          [userId]: {
            id: userId,
            email: trimmedEmail,
            password,
            createdAtISO: nowISO(),
          },
        },
      },
    }));

    return { success: true };
  }

  static async signIn(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    const trimmedEmail = email.trim().toLowerCase();

    if (!validateEmail(trimmedEmail)) {
      return { success: false, error: 'Invalid email address' };
    }

    if (!password) {
      return { success: false, error: 'Password is required' };
    }

    const tree = await StateTreeRepository.getTree();

    const user = Object.values(tree.users.byId).find((u) => u.email === trimmedEmail);
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    if (user.password !== password) {
      return { success: false, error: 'Incorrect password' };
    }

    const token = generateToken();

    await StateTreeRepository.updateTree((current) => ({
      ...current,
      updatedAtISO: nowISO(),
      auth: {
        ...current.auth,
        status: 'signed_in',
        token,
        lastLoginAt: nowISO(),
      },
    }));

    return { success: true };
  }

  static async signOut(): Promise<void> {
    await StateTreeRepository.updateTree((current) => ({
      ...current,
      updatedAtISO: nowISO(),
      auth: {
        status: 'signed_out',
        biometricsEnabled: current.auth.biometricsEnabled,
      },
    }));
  }
}
