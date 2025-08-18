import express, { Router } from 'express';
import { KeywordController } from '../controllers/keywordController.js';
import { authenticateToken } from '../middleware/auth.js';

const router: express.Router = Router();
const keywordController = new KeywordController();

router.use(authenticateToken);

router.post('/', keywordController.addKeyword.bind(keywordController));
router.get('/client/:client_id', keywordController.getKeywords.bind(keywordController));
router.post('/research', keywordController.researchKeywords.bind(keywordController));
router.post('/:keyword_id/track', keywordController.trackRankings.bind(keywordController));

export default router;