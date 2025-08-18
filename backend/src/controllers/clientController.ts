import { Request, Response } from 'express';
import pool from '../config/database.js';
import { CreateClientDto } from '../models/Client.js';
import { AuthRequest } from '../middleware/auth.js';

export class ClientController {
  async createClient(req: AuthRequest, res: Response) {
    try {
      const { name, website_url, description }: CreateClientDto = req.body;
      const createdBy = req.user!.id;

      const result = await pool.query(
        'INSERT INTO clients (name, website_url, description, created_by) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, website_url, description, createdBy]
      );

      // Assign client to user
      await pool.query(
        'INSERT INTO user_clients (user_id, client_id) VALUES ($1, $2)',
        [createdBy, result.rows[0].id]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Create client error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getClients(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const userRole = req.user!.role;

      let query = `
        SELECT c.*, 
               COUNT(k.id) as keywords_count,
               MAX(sa.created_at) as last_audit
        FROM clients c
        LEFT JOIN keywords k ON c.id = k.client_id
        LEFT JOIN site_audits sa ON c.id = sa.client_id
      `;
      let params: any[] = [];

      if (userRole !== 'admin') {
        query += `
          INNER JOIN user_clients uc ON c.id = uc.client_id
          WHERE uc.user_id = $1 AND c.is_active = true
        `;
        params = [userId];
      } else {
        query += ' WHERE c.is_active = true';
      }

      query += ' GROUP BY c.id ORDER BY c.created_at DESC';

      const result = await pool.query(query, params);
      res.json(result.rows);
    } catch (error) {
      console.error('Get clients error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getClient(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const userRole = req.user!.role;

      let query = 'SELECT * FROM clients WHERE id = $1 AND is_active = true';
      let params = [id];

      if (userRole !== 'admin') {
        query = `
          SELECT c.* FROM clients c
          INNER JOIN user_clients uc ON c.id = uc.client_id
          WHERE c.id = $1 AND uc.user_id = $2 AND c.is_active = true
        `;
        params = [id, userId];
      }

      const result = await pool.query(query, params);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Get client error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateClient(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { name, website_url, description } = req.body;
      const userId = req.user!.id;
      const userRole = req.user!.role;

      // Check if user has access to this client
      if (userRole !== 'admin') {
        const accessCheck = await pool.query(
          'SELECT 1 FROM user_clients WHERE user_id = $1 AND client_id = $2',
          [userId, id]
        );
        if (accessCheck.rows.length === 0) {
          return res.status(403).json({ error: 'Access denied' });
        }
      }

      const result = await pool.query(
        'UPDATE clients SET name = $1, website_url = $2, description = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
        [name, website_url, description, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update client error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteClient(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const userRole = req.user!.role;

      // Check if user has access to this client
      if (userRole !== 'admin') {
        const accessCheck = await pool.query(
          'SELECT 1 FROM user_clients WHERE user_id = $1 AND client_id = $2',
          [userId, id]
        );
        if (accessCheck.rows.length === 0) {
          return res.status(403).json({ error: 'Access denied' });
        }
      }

      await pool.query(
        'UPDATE clients SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
        [id]
      );

      res.json({ message: 'Client deleted successfully' });
    } catch (error) {
      console.error('Delete client error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}