import { Router } from 'express';
import auth from '../middlewares/auth';
import { getChatWithUser } from '../controllers/chat.controller';
const router = Router();
router.get('/between/:userId', auth, getChatWithUser);
export default router;
