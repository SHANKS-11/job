import { Router } from 'express';
import auth from '../middlewares/auth';
import { getMe, updateMe, getProfile, updatePassword } from '../controllers/user.controller';
const router = Router();
router.get('/me', auth, getMe);
router.put('/me', auth, updateMe);
router.get('/profile/:id', auth, getProfile);
router.put('/me/password', auth, updatePassword);
export default router;
