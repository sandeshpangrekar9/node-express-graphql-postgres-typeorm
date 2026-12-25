import { Router } from 'express';
import { getHealth } from '../controllers/api/health.controller.js';

const router = Router();

// Health check
router.get('/health', getHealth);

export default router;