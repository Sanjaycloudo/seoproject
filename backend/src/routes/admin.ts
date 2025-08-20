import express, { Router } from 'express';
import { AdminController } from '../controllers/adminController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router: express.Router = Router();
const adminController = new AdminController();

router.use(authenticateToken);
router.use(requireRole(['admin']));

router.get('/users', adminController.getUsers.bind(adminController));
router.post('/users', adminController.createUser.bind(adminController));
router.put('/users/:id', adminController.updateUser.bind(adminController));
router.post('/assign-client', adminController.assignClientToUser.bind(adminController));
router.get('/stats', adminController.getPlatformStats.bind(adminController));

export default router;