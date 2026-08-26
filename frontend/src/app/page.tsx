"use client";
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Code2, Terminal, Users } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[100px] -z-10 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-4xl w-full text-center space-y-8"
      >
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
          Master Your Coding <br className="hidden md:block" />
          <span className="gradient-text">Potential</span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          AlgoArena is a next-generation coding judge. Practice algorithms, compete in thrilling contests, and rise to the top of the global leaderboard.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link href="/problems" className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-full font-semibold transition-all hover:scale-105 flex items-center gap-2">
            Start Coding <ArrowRight className="w-5 h-5" />
          </Link>
          <Link href="/contests" className="glass hover:bg-white/10 px-8 py-4 rounded-full font-semibold transition-all flex items-center gap-2">
            View Contests
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16">
          <FeatureCard 
            icon={<Code2 className="w-8 h-8 text-primary" />}
            title="Extensive Problem Bank"
            desc="Hundreds of curated challenges from arrays to dynamic programming."
          />
          <FeatureCard 
            icon={<Terminal className="w-8 h-8 text-accent" />}
            title="Lightning Fast Judge"
            desc="Sandboxed execution engine supporting C++, Python, and more."
          />
          <FeatureCard 
            icon={<Users className="w-8 h-8 text-emerald-400" />}
            title="Global Competitions"
            desc="Join real-time contests and climb the global ranking ladder."
          />
        </div>
      </motion.div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="glass-card p-6 rounded-2xl text-left border border-white/5 relative overflow-hidden group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{desc}</p>
    </motion.div>
  );
}
