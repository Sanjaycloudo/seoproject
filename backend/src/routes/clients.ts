import express, { Router } from 'express';
import { ClientController } from '../controllers/clientController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router: express.Router = Router();
const clientController = new ClientController();

router.use(authenticateToken);

router.post('/', requireRole(['admin', 'client_manager']), clientController.createClient.bind(clientController));
router.get('/', clientController.getClients.bind(clientController));
router.get('/:id', clientController.getClient.bind(clientController));
router.put('/:id', requireRole(['admin', 'client_manager']), clientController.updateClient.bind(clientController));
router.delete('/:id', requireRole(['admin', 'client_manager']), clientController.deleteClient.bind(clientController));

export default router;