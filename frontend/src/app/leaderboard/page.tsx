"use client";
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { motion } from 'framer-motion';
import { Loader2, Trophy } from 'lucide-react';

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/contests/leaderboard')
      .then(res => {
        setLeaderboard(res.data);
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
    <div className="max-w-4xl mx-auto w-full p-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="bg-gradient-to-tr from-yellow-400 to-amber-600 p-3 rounded-2xl shadow-lg shadow-yellow-500/20">
          <Trophy className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Global Leaderboard</h1>
          <p className="text-muted-foreground">Top coders ranked by problems solved</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden p-2">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-muted-foreground">
              <th className="p-4 font-semibold text-sm w-24 text-center">Rank</th>
              <th className="p-4 font-semibold text-sm">User</th>
              <th className="p-4 font-semibold text-sm text-right">Solved</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((user, idx) => (
              <motion.tr 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={user.userId} 
                className="border-b border-white/5 hover:bg-white/5 transition-colors group"
              >
                <td className="p-4 text-center">
                  <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                    idx === 0 ? 'bg-yellow-400 text-yellow-950 shadow-[0_0_15px_rgba(250,204,21,0.5)]' :
                    idx === 1 ? 'bg-gray-300 text-gray-900 shadow-[0_0_15px_rgba(209,213,219,0.5)]' :
                    idx === 2 ? 'bg-amber-600 text-amber-50 shadow-[0_0_15px_rgba(217,119,6,0.5)]' :
                    'bg-white/5 text-muted-foreground'
                  }`}>
                    {idx + 1}
                  </span>
                </td>
                <td className="p-4 font-medium text-lg flex items-center gap-3">
                  {user.username}
                </td>
                <td className="p-4 text-right">
                  <span className="font-bold text-primary text-lg">{user.solvedCount}</span>
                </td>
              </motion.tr>
            ))}
            {leaderboard.length === 0 && (
              <tr>
                <td colSpan={3} className="p-12 text-center text-muted-foreground">
                  No submissions yet. Be the first to solve a problem!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
