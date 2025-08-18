import express, { Router } from 'express';
import { SEOController } from '../controllers/seoController.js';
import { authenticateToken } from '../middleware/auth.js';

const router: express.Router = Router();
const seoController = new SEOController();

router.use(authenticateToken);

router.post('/audit/:client_id', seoController.auditSite.bind(seoController));
router.post('/competitors/:client_id', seoController.analyzeCompetitors.bind(seoController));
router.post('/content-suggestions/:client_id', seoController.generateContentSuggestions.bind(seoController));
router.post('/report/:client_id', seoController.generateReport.bind(seoController));

export default router;