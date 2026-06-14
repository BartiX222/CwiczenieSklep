import {Router} from 'express';
import admin from "../controllers/adminController.js";

const router = Router();
router.get('/', admin);

export default router;