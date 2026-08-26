import express from 'express';
import { getProblems, getProblemById, createProblem, deleteProblem } from '../controllers/problemController';
import { protect, adminOnly } from '../middleware/auth';

const router = express.Router();

router.get('/', getProblems);
router.get('/:id', getProblemById);
router.post('/', protect, adminOnly, createProblem);
router.delete('/:id', protect, adminOnly, deleteProblem);

export default router;
