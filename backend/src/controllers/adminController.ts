import { Request, Response } from 'express';
import pool from '../config/database.js';
import { hashPassword } from '../utils/auth.js';
import { AuthRequest } from '../middleware/auth.js';

export class AdminController {
  async getUsers(req: AuthRequest, res: Response) {
    try {
      const result = await pool.query(
        'SELECT id, email, name, role, is_active, created_at FROM users ORDER BY created_at DESC'
      );

      res.json(result.rows);
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async createUser(req: AuthRequest, res: Response) {
    try {
      const { email, password, name, role = 'viewer' } = req.body;

      // Check if user already exists
      const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existingUser.rows.length > 0) {
        return res.status(400).json({ error: 'User already exists' });
      }

      // Hash password
      const hashedPassword = await hashPassword(password);

      // Create user
      const result = await pool.query(
        'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4) RETURNING id, email, name, role, is_active, created_at',
        [email, hashedPassword, name, role]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Create user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateUser(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { name, role, is_active } = req.body;

      const result = await pool.query(
        'UPDATE users SET name = $1, role = $2, is_active = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING id, email, name, role, is_active, created_at',
        [name, role, is_active, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async assignClientToUser(req: AuthRequest, res: Response) {
    try {
      const { user_id, client_id } = req.body;

      // Check if assignment already exists
      const existing = await pool.query(
        'SELECT id FROM user_clients WHERE user_id = $1 AND client_id = $2',
        [user_id, client_id]
      );

      if (existing.rows.length > 0) {
        return res.status(400).json({ error: 'User already assigned to this client' });
      }

      await pool.query(
        'INSERT INTO user_clients (user_id, client_id) VALUES ($1, $2)',
        [user_id, client_id]
      );

      res.json({ message: 'Client assigned to user successfully' });
    } catch (error) {
      console.error('Assign client error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getPlatformStats(req: AuthRequest, res: Response) {
    try {
      // Get basic counts
      const usersCount = await pool.query('SELECT COUNT(*) FROM users WHERE is_active = true');
      const clientsCount = await pool.query('SELECT COUNT(*) FROM clients WHERE is_active = true');
      const keywordsCount = await pool.query('SELECT COUNT(*) FROM keywords WHERE is_active = true');
      const auditsCount = await pool.query('SELECT COUNT(*) FROM site_audits');

      // Get API usage stats
      const apiUsage = await pool.query(
        'SELECT api_type, SUM(requests_count) as total_requests FROM api_usage WHERE date >= CURRENT_DATE - INTERVAL \'30 days\' GROUP BY api_type'
      );

      res.json({
        users: parseInt(usersCount.rows[0].count),
        clients: parseInt(clientsCount.rows[0].count),
        keywords: parseInt(keywordsCount.rows[0].count),
        audits: parseInt(auditsCount.rows[0].count),
        api_usage: apiUsage.rows,
      });
    } catch (error) {
      console.error('Platform stats error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}