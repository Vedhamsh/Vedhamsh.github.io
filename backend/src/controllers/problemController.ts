import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { Difficulty } from '@prisma/client';

export const getProblems = async (req: Request, res: Response): Promise<void> => {
  try {
    const problems = await prisma.problem.findMany({
      select: {
        id: true,
        title: true,
        difficulty: true,
        tags: true,
        createdAt: true,
      },
    });
    res.json(problems);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getProblemById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const problem = await prisma.problem.findUnique({
      where: { id },
      include: {
        testCases: {
          where: { isHidden: false },
          select: { input: true, output: true }
        }
      }
    });

    if (problem) {
      res.json(problem);
    } else {
      res.status(404).json({ message: 'Problem not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createProblem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, difficulty, tags, constraints, hints, editorial, testCases } = req.body;

    const problem = await prisma.problem.create({
      data: {
        title,
        description,
        difficulty: difficulty as Difficulty,
        tags: tags || [],
        constraints,
        hints: hints || [],
        editorial,
        testCases: {
          create: testCases || []
        }
      },
      include: {
        testCases: true
      }
    });

    res.status(201).json(problem);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProblem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const problem = await prisma.problem.findUnique({
      where: { id }
    });

    if (!problem) {
      res.status(404).json({ message: 'Problem not found' });
      return;
    }

    await prisma.problem.delete({
      where: { id }
    });

    res.json({ message: 'Problem removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
