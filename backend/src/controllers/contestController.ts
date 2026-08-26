import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';

export const createContest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, startTime, endTime, problems } = req.body;
    
    const contest = await prisma.contest.create({
      data: {
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        problems: {
          create: problems.map((pid: string) => ({ problemId: pid }))
        }
      }
    });
    
    res.status(201).json(contest);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getContests = async (req: Request, res: Response): Promise<void> => {
  try {
    const contests = await prisma.contest.findMany({
      orderBy: { startTime: 'desc' }
    });
    res.json(contests);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getContestById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const contest = await prisma.contest.findUnique({
      where: { id },
      include: {
        problems: {
          include: {
            problem: {
              select: {
                id: true,
                title: true,
                difficulty: true,
                tags: true,
              }
            }
          }
        },
        participants: {
          include: { user: { select: { username: true } } },
          orderBy: [{ score: 'desc' }, { penalty: 'asc' }]
        }
      }
    });

    if (contest) {
      res.json(contest);
    } else {
      res.status(404).json({ message: 'Contest not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getGlobalLeaderboard = async (req: Request, res: Response): Promise<void> => {
  try {
    // A simplified leaderboard based on total accepted submissions per user.
    // In a real scenario, this would group by distinct problems solved.
    const rawLeaderboard = await prisma.submission.groupBy({
      by: ['userId'],
      where: { status: 'ACCEPTED' },
      _count: { problemId: true },
    });

    const userIds = rawLeaderboard.map((u: any) => u.userId);
    
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, username: true }
    });

    const leaderboard = rawLeaderboard.map((u: any) => {
      const user = users.find(x => x.id === u.userId);
      return {
        userId: u.userId,
        username: user?.username || 'Unknown',
        solvedCount: u._count.problemId
      };
    }).sort((a: any, b: any) => b.solvedCount - a.solvedCount);

    res.json(leaderboard);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getContestLeaderboard = async (req: Request, res: Response): Promise<void> => {
  try {
    const contestId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const leaderboard = await prisma.contestParticipant.findMany({
      where: { contestId },
      include: { user: { select: { username: true } } },
      orderBy: [
        { score: 'desc' },
        { penalty: 'asc' }
      ]
    });
    
    res.json(leaderboard);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
