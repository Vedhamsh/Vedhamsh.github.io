import express from 'express';
import { createContest, getContests, getContestById, getGlobalLeaderboard, getContestLeaderboard } from '../controllers/contestController';
import { protect, adminOnly } from '../middleware/auth';

const router = express.Router();

router.get('/', getContests);
router.post('/', protect, adminOnly, createContest);
router.get('/leaderboard', getGlobalLeaderboard);
router.get('/:id', getContestById);
router.get('/:id/leaderboard', getContestLeaderboard);

export default router;
