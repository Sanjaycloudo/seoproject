import 'dotenv/config';
import { Request, Response } from 'express';
import pool from '../config/database.js';
import { SerpApiService } from '../services/serpApi.js';
import { OpenAIService } from '../services/openaiService.js';
import { AuthRequest } from '../middleware/auth.js';
import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';

// Prefer a local Puppeteer cache under /home/ubuntu/.cache/puppeteer,
// but allow override via env:
//   - PUPPETEER_CACHE_DIR
//   - PUPPETEER_EXECUTABLE_PATH (direct binary path)
process.env.PUPPETEER_CACHE_DIR =
  process.env.PUPPETEER_CACHE_DIR || '/home/ubuntu/.cache/puppeteer';

function findChromeFromCache(cacheDir: string): string | undefined {
  const base = path.join(cacheDir, 'chrome-headless-shell');
  if (!fs.existsSync(base)) return undefined;

  // Expected layout:
  // chrome-headless-shell/
  //   linux-<version>/
  //     chrome-headless-shell-linux64/
  //       chrome-headless-shell
  const versions = fs
    .readdirSync(base)
    .filter((n) => n.startsWith('linux-'))
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' }));

  for (const v of versions) {
    const candidate = path.join(base, v, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

const RESOLVED_CHROME_PATH =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  findChromeFromCache(process.env.PUPPETEER_CACHE_DIR!);

export class SEOController {
  private serpApi = new SerpApiService();
  private openaiService = new OpenAIService();

  async auditSite(req: AuthRequest, res: Response) {
    try {
      const { client_id } = req.params;
      
      // Verify access
      const accessCheck = await this.verifyClientAccess(req.user!.id, client_id, req.user!.role);
      if (!accessCheck) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Get client website URL
      const clientResult = await pool.query('SELECT website_url FROM clients WHERE id = $1', [client_id]);
      if (clientResult.rows.length === 0) {
        return res.status(404).json({ error: 'Client not found' });
      }

      const websiteUrl = clientResult.rows[0].website_url;

      // Perform technical SEO audit
      const auditData = await this.performTechnicalAudit(websiteUrl);

      // Store audit results
      const result = await pool.query(
        'INSERT INTO site_audits (client_id, audit_data, score, issues_found, recommendations) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [client_id, JSON.stringify(auditData), auditData.score, auditData.issues.length, auditData.recommendations]
      );

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Site audit error:', error);
      res.status(500).json({ error: 'Failed to perform site audit' });
    }
  }

  async analyzeCompetitors(req: AuthRequest, res: Response) {
    try {
      const { client_id } = req.params;
      const { competitor_urls } = req.body;

      // Verify access
      const accessCheck = await this.verifyClientAccess(req.user!.id, client_id, req.user!.role);
      if (!accessCheck) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const competitorAnalyses = [];

      for (const url of competitor_urls) {
        try {
          const domain = new URL(url).hostname;
          const analysisData = await this.serpApi.getCompetitorAnalysis(domain);
          
          // Store competitor analysis
          const result = await pool.query(
            'INSERT INTO competitor_analysis (client_id, competitor_url, analysis_data, keywords_overlap) VALUES ($1, $2, $3, $4) RETURNING *',
            [client_id, url, JSON.stringify(analysisData), analysisData.organic_keywords]
          );

          competitorAnalyses.push(result.rows[0]);
        } catch (error) {
          console.error(`Error analyzing competitor ${url}:`, error);
        }
      }

      res.json(competitorAnalyses);
    } catch (error) {
      console.error('Competitor analysis error:', error);
      res.status(500).json({ error: 'Failed to analyze competitors' });
    }
  }

  async generateContentSuggestions(req: AuthRequest, res: Response) {
    try {
      const { client_id } = req.params;
      const { page_url, content, target_keyword } = req.body;

      // Verify access
      const accessCheck = await this.verifyClientAccess(req.user!.id, client_id, req.user!.role);
      if (!accessCheck) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Get AI analysis and suggestions
      const analysis = await this.openaiService.analyzeSEOContent(content, target_keyword);

      // Store content suggestions
      const suggestions = [];
      for (const suggestion of analysis.content_suggestions) {
        const result = await pool.query(
          'INSERT INTO content_suggestions (client_id, page_url, suggestion_type, original_content, suggested_content) VALUES ($1, $2, $3, $4, $5) RETURNING *',
          [client_id, page_url, suggestion.type, suggestion.original, suggestion.suggested]
        );
        suggestions.push(result.rows[0]);
      }

      res.json({
        analysis,
        suggestions,
      });
    } catch (error) {
      console.error('Content suggestions error:', error);
      res.status(500).json({ error: 'Failed to generate content suggestions' });
    }
  }

  async generateReport(req: AuthRequest, res: Response) {
    try {
      const { client_id } = req.params;
      const { report_type = 'monthly' } = req.body;

      // Verify access
      const accessCheck = await this.verifyClientAccess(req.user!.id, client_id, req.user!.role);
      if (!accessCheck) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Gather data for report
      const reportData = await this.gatherReportData(client_id, report_type);

      // Store report
      const result = await pool.query(
        'INSERT INTO reports (client_id, report_type, report_data, generated_by) VALUES ($1, $2, $3, $4) RETURNING *',
        [client_id, report_type, JSON.stringify(reportData), req.user!.id]
      );

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Generate report error:', error);
      res.status(500).json({ error: 'Failed to generate report' });
    }
  }

  private async performTechnicalAudit(url: string) {
    try {
      const browser = await puppeteer.launch({
        headless: 'new',
        executablePath: RESOLVED_CHROME_PATH,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
      });
      const page = await browser.newPage();
      
      await page.goto(url, { waitUntil: 'networkidle0' });
      
      // Get page content
      const content = await page.content();
      const $ = cheerio.load(content);

      // Analyze various SEO factors
      const issues = [];
      const recommendations = [];
      let score = 100;

      // Title tag analysis
      const title = $('title').text();
      if (!title) {
        issues.push('Missing title tag');
        score -= 10;
      } else if (title.length > 60) {
        issues.push('Title tag too long (>60 characters)');
        score -= 5;
      }

      // Meta description analysis
      const metaDescription = $('meta[name="description"]').attr('content');
      if (!metaDescription) {
        issues.push('Missing meta description');
        score -= 10;
      } else if (metaDescription.length > 160) {
        issues.push('Meta description too long (>160 characters)');
        score -= 5;
      }

      // Heading structure
      const h1Count = $('h1').length;
      if (h1Count === 0) {
        issues.push('Missing H1 tag');
        score -= 10;
      } else if (h1Count > 1) {
        issues.push('Multiple H1 tags found');
        score -= 5;
      }

      // Image alt tags
      const imagesWithoutAlt = $('img:not([alt])').length;
      if (imagesWithoutAlt > 0) {
        issues.push(`${imagesWithoutAlt} images missing alt attributes`);
        score -= Math.min(imagesWithoutAlt * 2, 20);
      }

      // Page speed (simulated)
      const loadTime = await page.evaluate(() => performance.timing.loadEventEnd - performance.timing.navigationStart);
      if (loadTime > 3000) {
        issues.push('Page load time is slow (>3 seconds)');
        score -= 15;
      }

      // Generate recommendations
      if (issues.length > 0) {
        recommendations.push('Fix all identified technical issues');
        recommendations.push('Optimize page loading speed');
        recommendations.push('Ensure proper heading structure (H1-H6)');
        recommendations.push('Add alt text to all images');
      }

      await browser.close();

      return {
        score: Math.max(score, 0),
        issues,
        recommendations,
        technical_details: {
          title_length: title?.length || 0,
          meta_description_length: metaDescription?.length || 0,
          h1_count: h1Count,
          images_without_alt: imagesWithoutAlt,
          load_time: loadTime,
        },
      };
    } catch (error) {
      console.error('Technical audit error:', error);
      return {
        score: 0,
        issues: ['Failed to perform technical audit'],
        recommendations: ['Ensure website is accessible and properly configured'],
        technical_details: {},
      };
    }
  }

  private async gatherReportData(clientId: string, reportType: string) {
    // Get keywords performance
    const keywordsResult = await pool.query(
      `SELECT k.*, AVG(r.position) as avg_position, COUNT(r.id) as rankings_count
       FROM keywords k
       LEFT JOIN rankings r ON k.id = r.keyword_id
       WHERE k.client_id = $1 AND k.is_active = true
       GROUP BY k.id`,
      [clientId]
    );

    // Get recent audits
    const auditsResult = await pool.query(
      'SELECT * FROM site_audits WHERE client_id = $1 ORDER BY created_at DESC LIMIT 5',
      [clientId]
    );

    // Get competitor analysis
    const competitorsResult = await pool.query(
      'SELECT * FROM competitor_analysis WHERE client_id = $1 ORDER BY created_at DESC LIMIT 5',
      [clientId]
    );

    return {
      keywords: keywordsResult.rows,
      audits: auditsResult.rows,
      competitors: competitorsResult.rows,
      generated_at: new Date().toISOString(),
      report_type: reportType,
    };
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

