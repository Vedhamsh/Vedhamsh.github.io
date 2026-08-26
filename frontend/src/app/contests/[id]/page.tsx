"use client";
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Loader2, Trophy, Clock, Calendar, ChevronRight, CheckCircle2 } from 'lucide-react';

type ProblemItem = {
  id: string;
  title: string;
  difficulty: string;
  tags: string[];
};

type ContestDetail = {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  problems: { problem: ProblemItem }[];
  participants: {
    user: { username: string };
    score: number;
    penalty: number;
  }[];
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

export default function ContestDetailPage() {
  const params = useParams();
  const [contest, setContest] = useState<ContestDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params.id) return;
    api.get(`/api/contests/${params.id}`)
      .then(res => {
        setContest(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [params.id]);

  if (loading) {
    return <div className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>;
  }

  if (!contest) {
    return <div className="flex-1 flex items-center justify-center text-muted-foreground">Contest not found.</div>;
  }

  const now = new Date();
  const start = new Date(contest.startTime);
  const end = new Date(contest.endTime);
  const isLive = now >= start && now <= end;
  const isEnded = now > end;

  return (
    <div className="max-w-5xl mx-auto w-full p-8 space-y-8">
      <div className="glass-card rounded-2xl p-8 border border-white/10 relative overflow-hidden">
        <div className="flex items-start justify-between relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                isLive ? 'text-emerald-400 bg-emerald-400/10' :
                isEnded ? 'text-muted-foreground bg-white/5' : 'text-blue-400 bg-blue-400/10'
              }`}>
                {isLive && <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 mr-2 animate-pulse" />}
                {isLive ? 'LIVE NOW' : isEnded ? 'CONTEST ENDED' : 'UPCOMING'}
              </span>
            </div>
            <h1 className="text-3xl font-bold mb-2">{contest.title}</h1>
            {contest.description && <p className="text-muted-foreground max-w-2xl">{contest.description}</p>}
            
            <div className="flex items-center gap-6 mt-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-primary" /> Start: {formatDateTime(contest.startTime)}</span>
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-accent" /> End: {formatDateTime(contest.endTime)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Problems */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            Contest Problems <span className="text-sm font-normal text-muted-foreground">({contest.problems.length})</span>
          </h2>

          <div className="space-y-3">
            {contest.problems.map(({ problem }, idx) => (
              <motion.div
                key={problem.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card rounded-xl p-5 hover:border-primary/50 transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center font-bold text-muted-foreground text-sm group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{problem.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded font-bold ${
                        problem.difficulty === 'EASY' ? 'text-emerald-400 bg-emerald-400/10' :
                        problem.difficulty === 'MEDIUM' ? 'text-yellow-400 bg-yellow-400/10' :
                        'text-red-400 bg-red-400/10'
                      }`}>
                        {problem.difficulty}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/problems/${problem.id}?contestId=${contest.id}`}
                  className="bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1"
                >
                  Solve <ChevronRight className="w-4 h-4" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right column: Standings preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" /> Standings
            </h2>
          </div>

          <div className="glass-card rounded-xl p-4 space-y-3">
            {contest.participants.slice(0, 5).map((p, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5">
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    idx === 0 ? 'bg-yellow-400 text-yellow-950' :
                    idx === 1 ? 'bg-gray-300 text-gray-900' :
                    idx === 2 ? 'bg-amber-600 text-white' : 'bg-white/10 text-muted-foreground'
                  }`}>
                    {idx + 1}
                  </span>
                  <span className="font-medium text-sm">{p.user.username}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-primary text-sm">{p.score} pts</span>
                </div>
              </div>
            ))}

            {contest.participants.length === 0 && (
              <div className="text-center text-muted-foreground text-sm py-4">
                No participants yet. Submit a solution to join the standings!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
