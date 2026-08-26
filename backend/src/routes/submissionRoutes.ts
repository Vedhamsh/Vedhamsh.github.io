import express from 'express';
import { submitCode, getSubmissions, runCodeHandler } from '../controllers/submissionController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.post('/run', protect, runCodeHandler);
router.post('/', protect, submitCode);
router.get('/', protect, getSubmissions);

export default router;
