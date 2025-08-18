import { Request, Response } from 'express';
import pool from '../config/database.js';
import { SerpApiService } from '../services/serpApi.js';
import { OpenAIService } from '../services/openaiService.js';
import { AuthRequest } from '../middleware/auth.js';

export class KeywordController {
  private serpApi = new SerpApiService();
  private openaiService = new OpenAIService();

  async addKeyword(req: AuthRequest, res: Response) {
    try {
      const { client_id, keyword } = req.body;
      
      // Verify user has access to client
      const accessCheck = await this.verifyClientAccess(req.user!.id, client_id, req.user!.role);
      if (!accessCheck) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Get real keyword data from SERP API
      const keywordData = await this.serpApi.getKeywordData(keyword);

      const result = await pool.query(
        'INSERT INTO keywords (client_id, keyword, search_volume, difficulty_score, competition) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [client_id, keywordData.keyword, keywordData.search_volume, keywordData.difficulty, keywordData.competition]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Add keyword error:', error);
      res.status(500).json({ error: 'Failed to add keyword' });
    }
  }

  async getKeywords(req: AuthRequest, res: Response) {
    try {
      const { client_id } = req.params;
      
      // Verify user has access to client
      const accessCheck = await this.verifyClientAccess(req.user!.id, client_id, req.user!.role);
      if (!accessCheck) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const result = await pool.query(
        `SELECT k.*, 
                COUNT(r.id) as rankings_count,
                AVG(r.position) as avg_position
         FROM keywords k
         LEFT JOIN rankings r ON k.id = r.keyword_id
         WHERE k.client_id = $1 AND k.is_active = true
         GROUP BY k.id
         ORDER BY k.created_at DESC`,
        [client_id]
      );

      res.json(result.rows);
    } catch (error) {
      console.error('Get keywords error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async researchKeywords(req: AuthRequest, res: Response) {
    try {
      const { topic, count = 10 } = req.body;

      // Get AI-generated keyword suggestions
      const suggestions = await this.openaiService.generateKeywordSuggestions(topic, count);
      
      // Get SERP data for each suggested keyword
      const keywordsWithData = await Promise.all(
        suggestions.map(async (keyword) => {
          try {
            const data = await this.serpApi.getKeywordData(keyword);
            return data;
          } catch (error) {
            console.error(`Error fetching data for keyword: ${keyword}`, error);
            return {
              keyword,
              search_volume: 0,
              difficulty: 0,
              competition: 'Unknown',
              cpc: 0,
            };
          }
        })
      );

      res.json(keywordsWithData);
    } catch (error) {
      console.error('Keyword research error:', error);
      res.status(500).json({ error: 'Failed to research keywords' });
    }
  }

  async trackRankings(req: AuthRequest, res: Response) {
    try {
      const { keyword_id } = req.params;
      
      // Get keyword and client info
      const keywordResult = await pool.query(
        'SELECT k.*, c.website_url FROM keywords k JOIN clients c ON k.client_id = c.id WHERE k.id = $1',
        [keyword_id]
      );

      if (keywordResult.rows.length === 0) {
        return res.status(404).json({ error: 'Keyword not found' });
      }

      const keyword = keywordResult.rows[0];
      
      // Verify access
      const accessCheck = await this.verifyClientAccess(req.user!.id, keyword.client_id, req.user!.role);
      if (!accessCheck) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Get current rankings from SERP API
      const domain = new URL(keyword.website_url).hostname;
      const rankings = await this.serpApi.getRankings(keyword.keyword, domain);

      // Store rankings in database
      for (const ranking of rankings) {
        await pool.query(
          'INSERT INTO rankings (keyword_id, position, url) VALUES ($1, $2, $3)',
          [keyword_id, ranking.position, ranking.url]
        );
      }

      // Get historical rankings
      const historyResult = await pool.query(
        'SELECT * FROM rankings WHERE keyword_id = $1 ORDER BY tracked_at DESC LIMIT 30',
        [keyword_id]
      );

      res.json({
        current_rankings: rankings,
        history: historyResult.rows,
      });
    } catch (error) {
      console.error('Track rankings error:', error);
      res.status(500).json({ error: 'Failed to track rankings' });
    }
  }

  private async verifyClientAccess(userId: string, clientId: string, userRole: string): Promise<boolean> {
    if (userRole === 'admin') {
      return true;
    }

    const result = await pool.query(
      'SELECT 1 FROM user_clients WHERE user_id = $1 AND client_id = $2',
      [userId, clientId]
    );

    return result.rows.length > 0;
  }
}