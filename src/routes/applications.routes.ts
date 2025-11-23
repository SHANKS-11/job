import { Router } from 'express';
import auth from '../middlewares/auth';
import { getMyApplications } from '../controllers/application.controller';
const router = Router();
router.get('/me', auth, getMyApplications);
export default router;
