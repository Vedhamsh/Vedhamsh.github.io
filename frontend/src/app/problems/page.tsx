"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

type Problem = {
  id: string;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  tags: string[];
};

export default function ProblemsPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/problems')
      .then(res => {
        setProblems(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full p-8">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2">Problem Bank</h1>
          <p className="text-muted-foreground">Select a problem to start coding</p>
        </div>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/5">
              <th className="p-4 font-semibold text-sm">Title</th>
              <th className="p-4 font-semibold text-sm">Difficulty</th>
              <th className="p-4 font-semibold text-sm">Tags</th>
              <th className="p-4 font-semibold text-sm text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {problems.map((prob, idx) => (
              <motion.tr 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={prob.id} 
                className="border-b border-white/5 hover:bg-white/5 transition-colors"
              >
                <td className="p-4 font-medium">{prob.title}</td>
                <td className="p-4">
                  <span className={`text-xs px-2 py-1 rounded-md font-bold ${
                    prob.difficulty === 'EASY' ? 'text-emerald-400 bg-emerald-400/10' :
                    prob.difficulty === 'MEDIUM' ? 'text-yellow-400 bg-yellow-400/10' :
                    'text-red-400 bg-red-400/10'
                  }`}>
                    {prob.difficulty}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex gap-2">
                    {(prob.tags || []).map((tag: string) => (
                      <span key={tag} className="text-xs text-muted-foreground bg-white/5 px-2 py-1 rounded-md">
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-4 text-right">
                  <Link href={`/problems/${prob.id}`} className="text-primary hover:text-primary/80 font-semibold text-sm">
                    Solve
                  </Link>
                </td>
              </motion.tr>
            ))}
            {problems.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-muted-foreground">
                  No problems available yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
