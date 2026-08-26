"use client";
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Loader2, Code2, CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react';

type Submission = {
  id: string;
  code: string;
  language: string;
  status: string;
  runtimeMs: number | null;
  createdAt: string;
  problemId: string;
  problem: {
    title: string;
  };
};

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'ACCEPTED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20">
        <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
      </span>
    );
  } else if (status === 'WRONG_ANSWER') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md font-bold text-red-400 bg-red-400/10 border border-red-400/20">
        <XCircle className="w-3.5 h-3.5" /> Wrong Answer
      </span>
    );
  } else if (status === 'TIME_LIMIT_EXCEEDED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md font-bold text-amber-400 bg-amber-400/10 border border-amber-400/20">
        <Clock className="w-3.5 h-3.5" /> Time Limit Exceeded
      </span>
    );
  } else {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md font-bold text-orange-400 bg-orange-400/10 border border-orange-400/20">
        <AlertTriangle className="w-3.5 h-3.5" /> {status.replace('_', ' ')}
      </span>
    );
  }
}

export default function SubmissionsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      api.get('/api/submissions')
        .then(res => {
          setSubmissions(res.data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return <div className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>;
  }

  return (
    <div className="max-w-5xl mx-auto w-full p-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="bg-gradient-to-tr from-primary to-accent p-3 rounded-2xl shadow-lg shadow-primary/20">
          <Code2 className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">My Submissions</h1>
          <p className="text-muted-foreground">Track your coding history and verdict details</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/5 text-muted-foreground">
              <th className="p-4 font-semibold text-sm">Problem</th>
              <th className="p-4 font-semibold text-sm">Language</th>
              <th className="p-4 font-semibold text-sm">Status</th>
              <th className="p-4 font-semibold text-sm">Runtime</th>
              <th className="p-4 font-semibold text-sm text-right">Submitted At</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((sub, idx) => (
              <motion.tr
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                key={sub.id}
                className="border-b border-white/5 hover:bg-white/5 transition-colors"
              >
                <td className="p-4 font-semibold text-foreground">
                  <Link href={`/problems/${sub.problemId}`} className="hover:text-primary transition-colors">
                    {sub.problem?.title || 'Unknown Problem'}
                  </Link>
                </td>
                <td className="p-4 text-sm font-mono text-muted-foreground">
                  {sub.language}
                </td>
                <td className="p-4">
                  <StatusBadge status={sub.status} />
                </td>
                <td className="p-4 text-sm font-mono text-muted-foreground">
                  {sub.runtimeMs !== null && sub.runtimeMs !== undefined ? `${sub.runtimeMs} ms` : '-'}
                </td>
                <td className="p-4 text-sm text-right text-muted-foreground">
                  {formatDateTime(sub.createdAt)}
                </td>
              </motion.tr>
            ))}

            {submissions.length === 0 && (
              <tr>
                <td colSpan={5} className="p-12 text-center text-muted-foreground">
                  No submissions yet. Go to the Problems page to solve your first challenge!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
