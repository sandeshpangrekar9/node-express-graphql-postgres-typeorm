import { Router } from 'express';
import { home } from '../controllers/home.controller.js';

const router = Router();

// Home page route
router.get('/', home);

export default router;