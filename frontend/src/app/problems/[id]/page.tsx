"use client";
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/app/context/AuthContext';
import Editor from '@monaco-editor/react';
import { Loader2, Play, Send, ChevronDown } from 'lucide-react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';

const LANGUAGE_OPTIONS = [
  { value: 'CPP', label: 'C++', monacoId: 'cpp', defaultCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    if (cin >> a >> b) {\n        cout << a + b;\n    }\n    return 0;\n}' },
  { value: 'PYTHON', label: 'Python', monacoId: 'python', defaultCode: '# Write your Python code here\nimport sys\nlines = sys.stdin.read().split()\nif lines:\n    print(lines[0])' },
  { value: 'JAVA', label: 'Java', monacoId: 'java', defaultCode: 'import java.util.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNext()) {\n            System.out.println(sc.next());\n        }\n    }\n}' },
  { value: 'JAVASCRIPT', label: 'JavaScript', monacoId: 'javascript', defaultCode: 'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf-8").trim();\nif (input) {\n    console.log(input);\n}' },
];

type Problem = {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  constraints: string;
  hints: string[];
  testCases: { input: string; output: string }[];
};

type TestResult = {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  status: string;
  runtimeMs?: number;
};

type Verdict = {
  id?: string;
  status: string;
  runtimeMs?: number;
  output?: string;
};

export default function ProblemWorkspace() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const contestId = searchParams.get('contestId');
  const { user } = useAuth();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [selectedLang, setSelectedLang] = useState(LANGUAGE_OPTIONS[0]);
  const [code, setCode] = useState(LANGUAGE_OPTIONS[0].defaultCode);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [running, setRunning] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [runResults, setRunResults] = useState<TestResult[] | null>(null);
  const [activeTab, setActiveTab] = useState<'verdict' | 'run'>('verdict');

  useEffect(() => {
    api.get(`/api/problems/${params.id}`)
      .then(res => {
        setProblem(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [params.id]);

  const handleLanguageChange = (langValue: string) => {
    const lang = LANGUAGE_OPTIONS.find(l => l.value === langValue)!;
    setSelectedLang(lang);
    setCode(lang.defaultCode);
  };

  const handleRun = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!problem) return;
    setRunning(true);
    setRunResults(null);
    setVerdict(null);
    setActiveTab('run');
    try {
      const res = await api.post('/api/submissions/run', {
        problemId: problem.id,
        code,
        language: selectedLang.value,
      });
      setRunResults(res.data.testResults);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error running code');
    }
    setRunning(false);
  };

  const handleSubmit = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!problem) return;
    setSubmitting(true);
    setVerdict(null);
    setRunResults(null);
    setActiveTab('verdict');
    try {
      const res = await api.post('/api/submissions', {
        problemId: problem.id,
        code,
        language: selectedLang.value,
        contestId: contestId || undefined,
      });
      setVerdict(res.data);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error submitting code');
    }
    setSubmitting(false);
  };

  if (loading) {
    return <div className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>;
  }

  if (!problem) {
    return <div className="flex-1 flex items-center justify-center text-muted-foreground">Problem not found.</div>;
  }

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Left Panel: Problem Description */}
      <div className="w-1/2 p-6 overflow-y-auto border-r border-white/10 bg-secondary/50">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          <h1 className="text-3xl font-bold mb-4">{problem.title}</h1>
          <div className="flex gap-2 mb-6">
            <span className={`text-xs px-2 py-1 rounded-md font-bold ${
              problem.difficulty === 'EASY' ? 'text-emerald-400 bg-emerald-400/10' :
              problem.difficulty === 'MEDIUM' ? 'text-yellow-400 bg-yellow-400/10' :
              'text-red-400 bg-red-400/10'
            }`}>{problem.difficulty}</span>
          </div>
          
          <div className="prose prose-invert max-w-none">
            <div className="whitespace-pre-wrap text-foreground/90 leading-relaxed">{problem.description}</div>
            
            <h3 className="text-lg font-bold mt-6 mb-2">Constraints:</h3>
            <pre className="bg-black/50 p-4 rounded-lg text-sm font-mono">{problem.constraints}</pre>

            {problem.testCases && problem.testCases.length > 0 && (
              <>
                <h3 className="text-lg font-bold mt-6 mb-2">Examples:</h3>
                {problem.testCases.map((tc, idx) => (
                  <div key={idx} className="bg-black/30 rounded-lg p-4 mb-3 border border-white/5">
                    <div className="mb-2">
                      <span className="text-xs font-semibold text-muted-foreground">Input:</span>
                      <pre className="text-sm font-mono mt-1">{tc.input}</pre>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-muted-foreground">Output:</span>
                      <pre className="text-sm font-mono mt-1">{tc.output}</pre>
                    </div>
                  </div>
                ))}
              </>
            )}

            {problem.hints && problem.hints.length > 0 && (
              <details className="mt-6">
                <summary className="cursor-pointer text-primary hover:text-primary/80 font-semibold">💡 Hints</summary>
                <ul className="mt-2 space-y-1">
                  {problem.hints.map((hint: string, idx: number) => (
                    <li key={idx} className="text-muted-foreground text-sm">• {hint}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </motion.div>
      </div>

      {/* Right Panel: Code Editor */}
      <div className="w-1/2 flex flex-col">
        <div className="glass p-2 flex justify-between items-center">
          <div className="flex items-center gap-4 px-2">
            <div className="relative">
              <select
                value={selectedLang.value}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="appearance-none bg-white/10 border border-white/10 rounded-md px-3 py-1.5 pr-8 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map(lang => (
                  <option key={lang.value} value={lang.value} className="bg-secondary text-foreground">
                    {lang.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleRun}
              disabled={running}
              className="bg-white/10 hover:bg-white/20 px-4 py-1.5 rounded-md text-sm flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              Run
            </button>
            <button 
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-1.5 rounded-md text-sm flex items-center gap-2 font-semibold transition-colors disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} 
              Submit
            </button>
          </div>
        </div>
        
        <div className="flex-1">
          <Editor
            height="100%"
            language={selectedLang.monacoId}
            theme="vs-dark"
            value={code}
            onChange={(val) => setCode(val || '')}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              fontFamily: "'JetBrains Mono', monospace",
              padding: { top: 16 },
              scrollBeyondLastLine: false,
            }}
          />
        </div>

        {/* Results Panel */}
        {(verdict || runResults) && (
          <div className="h-56 border-t border-white/10 bg-secondary flex flex-col">
            {/* Tabs */}
            <div className="flex border-b border-white/10">
              {verdict && (
                <button
                  onClick={() => setActiveTab('verdict')}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    activeTab === 'verdict' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Verdict
                </button>
              )}
              {runResults && (
                <button
                  onClick={() => setActiveTab('run')}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    activeTab === 'run' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Run Results
                </button>
              )}
            </div>

            <div className="flex-1 p-4 overflow-y-auto">
              {activeTab === 'verdict' && verdict && (
                <div>
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    Verdict: 
                    <span className={verdict.status === 'ACCEPTED' ? 'text-emerald-400' : 'text-red-400'}>
                      {verdict.status}
                    </span>
                  </h3>
                  {verdict.runtimeMs && <p className="text-sm text-muted-foreground">Runtime: {verdict.runtimeMs}ms</p>}
                  {verdict.status !== 'ACCEPTED' && verdict.output && (
                    <pre className="text-xs text-red-400 mt-2 whitespace-pre-wrap bg-black/30 p-2 rounded">{verdict.output}</pre>
                  )}
                </div>
              )}

              {activeTab === 'run' && runResults && (
                <div className="space-y-3">
                  {runResults.map((result, idx) => (
                    <div key={idx} className={`p-3 rounded-lg border ${
                      result.status === 'ACCEPTED' 
                        ? 'border-emerald-500/20 bg-emerald-500/5' 
                        : 'border-red-500/20 bg-red-500/5'
                    }`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold">Test Case {idx + 1}</span>
                        <span className={`text-xs font-bold ${
                          result.status === 'ACCEPTED' ? 'text-emerald-400' : 'text-red-400'
                        }`}>{result.status}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <div>
                          <span className="text-muted-foreground">Expected:</span>
                          <pre className="mt-0.5">{result.expectedOutput}</pre>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Got:</span>
                          <pre className="mt-0.5">{result.actualOutput}</pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
