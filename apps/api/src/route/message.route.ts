import { Router } from 'express';
import type { Router as ExpressRouter } from 'express';
import { verifyAccessToken } from '../middleware/auth.middleware.js';
import { getUsersForSearchController } from '../controller/message.controller.js';

const router: ExpressRouter = Router();

router.get('/list', verifyAccessToken, getUsersForSearchController);

export default router;
