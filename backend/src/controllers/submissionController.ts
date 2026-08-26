import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { runCode } from '../judge/runner';
import { Language, SubmissionStatus } from '@prisma/client';

export const runCodeHandler = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { problemId, code, language } = req.body;

    if (!problemId || !code || !language) {
      res.status(400).json({ message: 'Missing fields: problemId, code, language required' });
      return;
    }

    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: { testCases: { where: { isHidden: false } } }
    });

    if (!problem) {
      res.status(404).json({ message: 'Problem not found' });
      return;
    }

    if (problem.testCases.length === 0) {
      res.status(400).json({ message: 'No visible test cases available for this problem' });
      return;
    }

    const results = [];
    for (const testCase of problem.testCases) {
      const result = await runCode(code, language, testCase.input, testCase.output);
      results.push({
        input: testCase.input,
        expectedOutput: testCase.output,
        actualOutput: result.output || '',
        status: result.status,
        runtimeMs: result.runtimeMs,
      });
    }

    const allPassed = results.every(r => r.status === 'ACCEPTED');
    res.json({
      overallStatus: allPassed ? 'ACCEPTED' : 'FAILED',
      testResults: results,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const submitCode = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { problemId, code, language, contestId } = req.body;
    const userId = req.user.id;

    if (!problemId || !code || !language) {
      res.status(400).json({ message: 'Missing fields' });
      return;
    }

    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: { testCases: true }
    });

    if (!problem) {
      res.status(404).json({ message: 'Problem not found' });
      return;
    }

    let finalStatus: SubmissionStatus = 'ACCEPTED';
    let maxRuntime = 0;
    
    // Evaluate against all test cases
    for (const testCase of problem.testCases) {
      const result = await runCode(code, language, testCase.input, testCase.output);
      
      if (result.runtimeMs && result.runtimeMs > maxRuntime) {
        maxRuntime = result.runtimeMs;
      }

      if (result.status !== 'ACCEPTED') {
        finalStatus = result.status as SubmissionStatus;
        break; // Stop at first failing testcase
      }
    }

    const submission = await prisma.submission.create({
      data: {
        code,
        language: language as Language,
        status: finalStatus,
        runtimeMs: finalStatus === 'COMPILATION_ERROR' ? null : maxRuntime,
        userId,
        problemId,
        contestId: contestId || null
      }
    });
    
    // Update ContestParticipant score/penalty if it was part of a contest and was accepted
    if (contestId && finalStatus === 'ACCEPTED') {
      const participant = await prisma.contestParticipant.findUnique({
        where: { userId_contestId: { userId, contestId } }
      });
      if (participant) {
        // Very basic scoring logic for demonstration
        await prisma.contestParticipant.update({
          where: { userId_contestId: { userId, contestId } },
          data: { score: participant.score + 100 }
        });
      }
    }

    res.status(201).json(submission);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getSubmissions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const submissions = await prisma.submission.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { problem: { select: { title: true } } }
    });
    res.json(submissions);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
