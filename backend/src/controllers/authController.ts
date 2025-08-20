import { Request, Response } from 'express';
import { hashPassword, comparePassword, generateToken } from '../utils/auth.js';
import { v4 as uuidv4 } from 'uuid';

// Demo user data (in production, this would be from database)
// Use UUIDs for demo user IDs to match the database schema which expects
// UUID primary keys. Generating the ID at module load time ensures a
// consistent value across requests during runtime.
const demoUsers = [
  {
    id: uuidv4(),
    email: 'admin@seopro.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password: admin123
    role: 'admin',
    name: 'Admin User'
  }
];

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const { email, password, name, role = 'user' } = req.body;

      // Check if user already exists
      const existingUser = demoUsers.find(user => user.email === email);
      if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
      }

      // Hash password
      const hashedPassword = await hashPassword(password);

      // Create new user (in production, save to database). Use a
      // freshly generated UUID for the ID instead of incrementing a
      // number. This matches the UUID type of the users.id column.
      const newUser = {
        id: uuidv4(),
        email,
        password: hashedPassword,
        role,
        name
      };

      demoUsers.push(newUser);

      // Generate token
      const token = generateToken({ id: newUser.id, email: newUser.email, role: newUser.role });

      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      // Find user (in production, query database)
      const user = demoUsers.find(user => user.email === email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // For demo purposes, allow both hashed and plain password
      let isValidPassword = false;
      if (email === 'admin@seopro.com' && password === 'admin123') {
        isValidPassword = true;
      } else {
        isValidPassword = await comparePassword(password, user.password);
      }

      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Generate token
      const token = generateToken({ id: user.id, email: user.email, role: user.role });

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.id;

      // Find user (in production, query database)
      const user = demoUsers.find(user => user.id === userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Profile error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

