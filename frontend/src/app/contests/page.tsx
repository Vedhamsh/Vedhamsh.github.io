"use client";
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { motion } from 'framer-motion';
import { Loader2, Trophy, Clock, Calendar, Users, ChevronRight } from 'lucide-react';
import Link from 'next/link';

type Contest = {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
};

function getContestStatus(startTime: string, endTime: string): { label: string; color: string; bgColor: string } {
  const now = new Date();
  const start = new Date(startTime);
  const end = new Date(endTime);
  
  if (now < start) {
    return { label: 'Upcoming', color: 'text-blue-400', bgColor: 'bg-blue-400/10' };
  } else if (now >= start && now <= end) {
    return { label: 'Live', color: 'text-emerald-400', bgColor: 'bg-emerald-400/10' };
  } else {
    return { label: 'Ended', color: 'text-muted-foreground', bgColor: 'bg-white/5' };
  }
}

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ContestsPage() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/contests')
      .then(res => {
        setContests(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>;
  }

  return (
    <div className="max-w-5xl mx-auto w-full p-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="bg-gradient-to-tr from-primary to-accent p-3 rounded-2xl shadow-lg shadow-primary/20">
          <Trophy className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Contests</h1>
          <p className="text-muted-foreground">Compete, solve, and climb the ranks</p>
        </div>
      </div>

      <div className="space-y-4">
        {contests.map((contest, idx) => {
          const status = getContestStatus(contest.startTime, contest.endTime);
          return (
            <motion.div
              key={contest.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="glass-card rounded-xl p-6 hover:border-white/10 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-xl font-bold group-hover:text-primary transition-colors">{contest.title}</h2>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${status.color} ${status.bgColor}`}>
                      {status.label === 'Live' && <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />}
                      {status.label}
                    </span>
                  </div>
                  {contest.description && (
                    <p className="text-muted-foreground text-sm mb-4">{contest.description}</p>
                  )}
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" /> {formatDateTime(contest.startTime)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" /> {formatDateTime(contest.endTime)}
                    </span>
                  </div>
                </div>
                <Link
                  href={`/contests/${contest.id}`}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2"
                >
                  Enter Contest <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          );
        })}
        {contests.length === 0 && (
          <div className="glass-card rounded-xl p-12 text-center text-muted-foreground">
            No contests available yet. Check back soon!
          </div>
        )}
      </div>
    </div>
  );
}
