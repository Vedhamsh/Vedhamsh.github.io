import Docker from 'dockerode';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { v4 as uuidv4 } from 'uuid';

const getDockerInstance = (): Docker | null => {
  try {
    if (fs.existsSync('/var/run/docker.sock')) {
      return new Docker({ socketPath: '/var/run/docker.sock' });
    }
    const homeSocket = path.join(process.env.HOME || '', '.docker/run/docker.sock');
    if (fs.existsSync(homeSocket)) {
      return new Docker({ socketPath: homeSocket });
    }
    return new Docker();
  } catch (e) {
    return null;
  }
};

const docker = getDockerInstance();

export type ExecutionResult = {
  status: 'ACCEPTED' | 'WRONG_ANSWER' | 'TIME_LIMIT_EXCEEDED' | 'RUNTIME_ERROR' | 'COMPILATION_ERROR';
  runtimeMs?: number;
  memoryKb?: number;
  output?: string;
};

type LanguageConfig = {
  image: string;
  fileName: string;
  cmd: string;
  localCmd: (fileName: string, inputPath: string) => string;
};

const LANGUAGE_CONFIGS: Record<string, LanguageConfig> = {
  CPP: {
    image: 'gcc:latest',
    fileName: 'main.cpp',
    cmd: 'g++ -o main main.cpp && ./main < input.txt',
    localCmd: (f, i) => `g++ -o ${path.join(path.dirname(f), 'main')} ${f} && ${path.join(path.dirname(f), 'main')} < ${i}`,
  },
  PYTHON: {
    image: 'python:3.11-slim',
    fileName: 'main.py',
    cmd: 'python main.py < input.txt',
    localCmd: (f, i) => `python3 ${f} < ${i}`,
  },
  JAVA: {
    image: 'openjdk:17-slim',
    fileName: 'Main.java',
    cmd: 'javac Main.java && java Main < input.txt',
    localCmd: (f, i) => `javac ${f} && java -cp ${path.dirname(f)} Main < ${i}`,
  },
  JAVASCRIPT: {
    image: 'node:20-alpine',
    fileName: 'main.js',
    cmd: 'node main.js < input.txt',
    localCmd: (f, i) => `node ${f} < ${i}`,
  },
};

const runLocalFallback = async (
  config: LanguageConfig,
  codePath: string,
  inputPath: string,
  expectedOutput: string,
  timeLimitMs: number,
  tempDir: string
): Promise<ExecutionResult> => {
  const startTime = Date.now();
  const command = config.localCmd(codePath, inputPath);

  return new Promise<ExecutionResult>((resolve) => {
    const process = exec(command, { timeout: timeLimitMs, cwd: tempDir }, (error, stdout, stderr) => {
      const runtimeMs = Date.now() - startTime;
      const outputStr = (stdout || stderr || '').trim();

      if (error) {
        if (error.killed || error.signal === 'SIGTERM') {
          return resolve({ status: 'TIME_LIMIT_EXCEEDED' });
        }
        if (outputStr.toLowerCase().includes('error:') || outputStr.toLowerCase().includes('error') || stderr) {
          return resolve({ status: 'COMPILATION_ERROR', output: outputStr || stderr });
        }
        return resolve({ status: 'RUNTIME_ERROR', output: outputStr || error.message });
      }

      const cleanExpected = expectedOutput.trim();
      if (cleanExpected === outputStr) {
        return resolve({ status: 'ACCEPTED', runtimeMs, output: outputStr });
      } else {
        return resolve({ status: 'WRONG_ANSWER', runtimeMs, output: outputStr });
      }
    });
  });
};

export const runCode = async (
  code: string,
  language: string,
  input: string,
  expectedOutput: string,
  timeLimitMs: number = 2000
): Promise<ExecutionResult> => {
  const config = LANGUAGE_CONFIGS[language];
  if (!config) {
    return { status: 'RUNTIME_ERROR', output: `Language '${language}' is not supported. Supported: ${Object.keys(LANGUAGE_CONFIGS).join(', ')}` };
  }

  const runId = uuidv4();
  const tempDir = path.join(__dirname, '../../temp', runId);
  fs.mkdirSync(tempDir, { recursive: true });

  const codePath = path.join(tempDir, config.fileName);
  fs.writeFileSync(codePath, code);
  const inputPath = path.join(tempDir, 'input.txt');
  fs.writeFileSync(inputPath, input);

  if (!docker) {
    try {
      return await runLocalFallback(config, codePath, inputPath, expectedOutput, timeLimitMs, tempDir);
    } finally {
      try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch (e) {}
    }
  }

  let container: Docker.Container | null = null;
  const startTime = Date.now();

  try {
    try {
      await docker.getImage(config.image).inspect();
    } catch (inspectErr) {
      await new Promise((resolve, reject) => {
        docker.pull(config.image, (err: any, stream: any) => {
          if (err) return reject(err);
          docker.modem.followProgress(stream, (err: any) => {
            if (err) return reject(err);
            resolve(true);
          });
        });
      });
    }

    container = await docker.createContainer({
      Image: config.image,
      Cmd: ['/bin/sh', '-c', config.cmd],
      WorkingDir: '/usr/src/app',
      HostConfig: {
        Binds: [`${tempDir}:/usr/src/app`],
        Memory: 256 * 1024 * 1024,
        MemorySwap: 256 * 1024 * 1024,
        NetworkMode: 'none',
      },
    });

    await container.start();

    let timeoutObj: NodeJS.Timeout;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutObj = setTimeout(() => reject(new Error('TIME_LIMIT_EXCEEDED')), timeLimitMs);
    });

    const waitPromise = container.wait();
    const result = await Promise.race([waitPromise, timeoutPromise]) as any;
    clearTimeout(timeoutObj!);

    const logs = await container.logs({ stdout: true, stderr: true });
    const outputStr = logs.toString('utf-8').replace(/[\x00-\x08\x0B-\x1F\x7F-\x9F]/g, '');

    const statusCode = result.StatusCode;
    if (statusCode !== 0) {
      if (outputStr.toLowerCase().includes('error:') || outputStr.toLowerCase().includes('error')) {
        return { status: 'COMPILATION_ERROR', output: outputStr };
      }
      return { status: 'RUNTIME_ERROR', output: outputStr };
    }

    const runtimeMs = Date.now() - startTime;
    const cleanExpected = expectedOutput.trim();
    const cleanActual = outputStr.trim();
    
    if (cleanExpected === cleanActual) {
      return { status: 'ACCEPTED', runtimeMs, output: cleanActual };
    } else {
      return { status: 'WRONG_ANSWER', runtimeMs, output: cleanActual };
    }
  } catch (err: any) {
    if (err.message === 'TIME_LIMIT_EXCEEDED') {
      if (container) {
        try { await container.kill(); } catch (e) {}
      }
      return { status: 'TIME_LIMIT_EXCEEDED' };
    }
    // Fallback to local process execution if Docker failed to create or run container
    try {
      return await runLocalFallback(config, codePath, inputPath, expectedOutput, timeLimitMs, tempDir);
    } catch (fallbackErr: any) {
      return { status: 'RUNTIME_ERROR', output: err.message };
    }
  } finally {
    if (container) {
      try { await container.remove({ force: true }); } catch (e) {}
    }
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch (e) {}
  }
};

