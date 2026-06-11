import { Request, Response } from 'express';
import { AuthService } from './auth.service';

export const register = async (req: Request, res: Response) => {
  try {
    const user = await AuthService.register(req.body);
    const { password, ...safeUser } = user as any;
    res.status(201).json({ status: 'success', data: { user: safeUser } });
  } catch (error: any) {
    let message = error.message || 'Registration failed';
    
    // Check for Prisma unique constraint violation code P2002
    if (error.code === 'P2002' || message.includes('Unique constraint failed')) {
      const targetStr = JSON.stringify(error.meta?.target || message);
      if (targetStr.includes('email')) {
        message = 'An account with this email address already exists. Try logging in instead.';
      } else if (targetStr.includes('phone')) {
        message = 'An account with this phone number already exists. Please verify your number.';
      } else {
        message = 'A user with these details is already registered.';
      }
    }
    
    res.status(400).json({ status: 'error', message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { token, user } = await AuthService.login(req.body.email, req.body.password);
    const { password, ...safeUser } = user as any;
    res.status(200).json({ status: 'success', data: { token, user: safeUser } });
  } catch (error: any) {
    // Map credential failures to a clean message
    const message = error.message === 'Invalid credentials' 
      ? 'The email or password you entered is incorrect. Please check your credentials and try again.' 
      : (error.message || 'Login failed');
      
    res.status(401).json({ status: 'error', message });
  }
};
