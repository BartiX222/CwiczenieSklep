import { Router } from 'express';
import * as auth from '../controllers/authController.js';

const router = Router();

router.get('/login', auth.showLogin);
router.post('/login', auth.handleLogin);
router.get('/register', auth.showRegister);
router.post('/register', auth.handleRegister);
router.get('/logout', auth.handleLogout);

export default router;
