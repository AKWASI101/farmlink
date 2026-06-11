import { prisma } from '../../core/prisma';
import { User, Role } from '@prisma/client';

export class AuthService {
  static async register(data: any): Promise<User> {
    // Basic implementation for now
    const user = await prisma.user.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        password: data.password, // TODO: Hash password
        role: data.role || Role.CONSUMER,
      },
    });
    return user;
  }

  static async login(email: string, password: string): Promise<{token: string, user: User}> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.password !== password) { // TODO: Check hashed password
      throw new Error('Invalid credentials');
    }
    // TODO: Generate JWT token
    const token = 'mock-jwt-token';
    return { token, user };
  }
}
