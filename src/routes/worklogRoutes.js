import {Router} from 'express';
import * as worklog from '../controllers/worklogController.js';

const router = Router();
router.get('/', worklog.page);
router.post('/start', worklog.start);
router.post("/end", worklog.end);
router.get("/history", worklog.history);

export default router;