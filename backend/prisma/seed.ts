import { PrismaClient, Role, Language, SubmissionStatus, Difficulty } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.contestParticipant.deleteMany();
  await prisma.contestProblem.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.testCase.deleteMany();
  await prisma.contest.deleteMany();
  await prisma.problem.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleared existing data.');

  // Create users
  const salt = await bcrypt.genSalt(10);

  const admin = await prisma.user.create({
    data: {
      username: 'admin',
      email: 'admin@algoarena.com',
      password: await bcrypt.hash('admin123', salt),
      role: 'ADMIN',
    },
  });

  const alice = await prisma.user.create({
    data: {
      username: 'coder_alice',
      email: 'alice@test.com',
      password: await bcrypt.hash('password123', salt),
    },
  });

  const bob = await prisma.user.create({
    data: {
      username: 'dev_bob',
      email: 'bob@test.com',
      password: await bcrypt.hash('password123', salt),
    },
  });

  const charlie = await prisma.user.create({
    data: {
      username: 'algo_charlie',
      email: 'charlie@test.com',
      password: await bcrypt.hash('password123', salt),
    },
  });

  console.log('👤 Created users: admin, coder_alice, dev_bob, algo_charlie');

  // Problem 1: Two Sum
  const twoSum = await prisma.problem.create({
    data: {
      title: 'Two Sum',
      description: 'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nReturn the answer in ascending order.',
      difficulty: 'EASY',
      tags: ['Arrays', 'Hash Map'],
      constraints: '2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9\nOnly one valid answer exists.',
      hints: ['Try using a hash map to store values you have seen so far.', 'For each element, check if target - element exists in the map.'],
      testCases: {
        create: [
          { input: '4\n2 7 11 15\n9', output: '0 1', isHidden: false },
          { input: '3\n3 2 4\n6', output: '1 2', isHidden: false },
          { input: '2\n3 3\n6', output: '0 1', isHidden: true },
        ],
      },
    },
  });

  // Problem 2: Reverse String
  const reverseString = await prisma.problem.create({
    data: {
      title: 'Reverse String',
      description: 'Write a function that reverses a string. The input string is given as a single line.\n\nYou must do this by modifying the input string in-place with O(1) extra memory (conceptually).\n\nPrint the reversed string.',
      difficulty: 'EASY',
      tags: ['Strings'],
      constraints: '1 <= s.length <= 10^5\ns consists of printable ASCII characters.',
      hints: ['Use two pointers, one at the start and one at the end.'],
      testCases: {
        create: [
          { input: 'hello', output: 'olleh', isHidden: false },
          { input: 'Hannah', output: 'hannaH', isHidden: false },
          { input: 'a', output: 'a', isHidden: true },
          { input: 'abcdefg', output: 'gfedcba', isHidden: true },
        ],
      },
    },
  });

  // Problem 3: Maximum Subarray
  const maxSubarray = await prisma.problem.create({
    data: {
      title: 'Maximum Subarray',
      description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.\n\nA subarray is a contiguous non-empty sequence of elements within an array.\n\nInput: First line contains n (size of array). Second line contains n space-separated integers.\nOutput: Print the maximum subarray sum.',
      difficulty: 'MEDIUM',
      tags: ['Arrays', 'Dynamic Programming'],
      constraints: '1 <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4',
      hints: ['Consider using Kadane\'s algorithm.', 'Track the current subarray sum and the maximum sum seen so far.'],
      testCases: {
        create: [
          { input: '9\n-2 1 -3 4 -1 2 1 -5 4', output: '6', isHidden: false },
          { input: '1\n1', output: '1', isHidden: false },
          { input: '5\n5 4 -1 7 8', output: '23', isHidden: true },
          { input: '3\n-1 -2 -3', output: '-1', isHidden: true },
        ],
      },
    },
  });

  // Problem 4: Valid Parentheses
  const validParentheses = await prisma.problem.create({
    data: {
      title: 'Valid Parentheses',
      description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.\n\nPrint "true" if valid, "false" otherwise.',
      difficulty: 'EASY',
      tags: ['Strings', 'Stack'],
      constraints: '1 <= s.length <= 10^4\ns consists of parentheses only: \'()[]{}\'.', 
      hints: ['Use a stack data structure.', 'Push opening brackets onto the stack, pop when you see a closing bracket.'],
      testCases: {
        create: [
          { input: '()', output: 'true', isHidden: false },
          { input: '()[]{}', output: 'true', isHidden: false },
          { input: '(]', output: 'false', isHidden: false },
          { input: '([)]', output: 'false', isHidden: true },
          { input: '{[]}', output: 'true', isHidden: true },
        ],
      },
    },
  });

  // Problem 5: Longest Common Subsequence
  const lcs = await prisma.problem.create({
    data: {
      title: 'Longest Common Subsequence',
      description: 'Given two strings text1 and text2, return the length of their longest common subsequence. If there is no common subsequence, return 0.\n\nA subsequence of a string is a new string generated from the original string with some characters (can be none) deleted without changing the relative order of the remaining characters.\n\nInput: Two lines, each containing a string.\nOutput: The length of the longest common subsequence.',
      difficulty: 'MEDIUM',
      tags: ['Dynamic Programming', 'Strings'],
      constraints: '1 <= text1.length, text2.length <= 1000\ntext1 and text2 consist of only lowercase English characters.',
      hints: ['Use a 2D DP table.', 'dp[i][j] represents the LCS of text1[0..i-1] and text2[0..j-1].'],
      testCases: {
        create: [
          { input: 'abcde\nace', output: '3', isHidden: false },
          { input: 'abc\nabc', output: '3', isHidden: false },
          { input: 'abc\ndef', output: '0', isHidden: true },
        ],
      },
    },
  });

  // Problem 6: N-Queens
  const nQueens = await prisma.problem.create({
    data: {
      title: 'N-Queens',
      description: 'The N-Queens puzzle is the problem of placing n queens on an n x n chessboard such that no two queens attack each other.\n\nGiven an integer n, print the number of distinct solutions to the N-Queens puzzle.\n\nInput: A single integer n.\nOutput: The number of distinct solutions.',
      difficulty: 'HARD',
      tags: ['Backtracking', 'Recursion'],
      constraints: '1 <= n <= 9',
      hints: ['Use backtracking to try placing queens row by row.', 'Track columns, and both diagonals to check for conflicts.'],
      testCases: {
        create: [
          { input: '4', output: '2', isHidden: false },
          { input: '1', output: '1', isHidden: false },
          { input: '8', output: '92', isHidden: true },
          { input: '5', output: '10', isHidden: true },
        ],
      },
    },
  });

  console.log('📝 Created 6 problems with test cases.');

  // Create a contest
  const now = new Date();
  const contest = await prisma.contest.create({
    data: {
      title: 'Weekly Challenge #1',
      description: 'Test your skills with a mix of easy to hard problems. Top performers earn bragging rights on the leaderboard!',
      startTime: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      endTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      problems: {
        create: [
          { problemId: twoSum.id },
          { problemId: maxSubarray.id },
          { problemId: nQueens.id },
        ],
      },
    },
  });

  console.log('🏆 Created contest: Weekly Challenge #1');

  // Create sample submissions
  await prisma.submission.createMany({
    data: [
      {
        code: '#include <iostream>\nusing namespace std;\nint main() { cout << "0 1"; return 0; }',
        language: 'CPP',
        status: 'ACCEPTED',
        runtimeMs: 45,
        userId: alice.id,
        problemId: twoSum.id,
      },
      {
        code: '#include <iostream>\nusing namespace std;\nint main() { cout << "0 1"; return 0; }',
        language: 'CPP',
        status: 'ACCEPTED',
        runtimeMs: 38,
        userId: alice.id,
        problemId: reverseString.id,
      },
      {
        code: '#include <iostream>\nusing namespace std;\nint main() { cout << "6"; return 0; }',
        language: 'CPP',
        status: 'ACCEPTED',
        runtimeMs: 52,
        userId: alice.id,
        problemId: maxSubarray.id,
      },
      {
        code: '#include <iostream>\nusing namespace std;\nint main() { return 0; }',
        language: 'CPP',
        status: 'WRONG_ANSWER',
        runtimeMs: 30,
        userId: bob.id,
        problemId: twoSum.id,
      },
      {
        code: '#include <iostream>\nusing namespace std;\nint main() { cout << "0 1"; return 0; }',
        language: 'CPP',
        status: 'ACCEPTED',
        runtimeMs: 41,
        userId: bob.id,
        problemId: twoSum.id,
      },
      {
        code: '#include <iostream>\nusing namespace std;\nint main() { cout << "2"; return 0; }',
        language: 'CPP',
        status: 'ACCEPTED',
        runtimeMs: 120,
        userId: charlie.id,
        problemId: nQueens.id,
      },
    ],
  });

  console.log('📤 Created sample submissions.');

  // Add contest participants
  await prisma.contestParticipant.createMany({
    data: [
      { userId: alice.id, contestId: contest.id, score: 200, penalty: 35 },
      { userId: bob.id, contestId: contest.id, score: 100, penalty: 50 },
      { userId: charlie.id, contestId: contest.id, score: 100, penalty: 120 },
    ],
  });

  console.log('🎮 Added contest participants.');
  console.log('✅ Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
