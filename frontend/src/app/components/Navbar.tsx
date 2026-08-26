"use client";
import Link from 'next/link';
import { Code2, Trophy, List, LogIn, LogOut, User, FileText } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';

export default function Navbar() {
  const { user, logout, loading } = useAuth();

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2">
        <div className="bg-gradient-to-tr from-primary to-accent p-2 rounded-lg">
          <Code2 className="text-white w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tight">Algo<span className="gradient-text">Arena</span></span>
      </Link>
      <div className="flex items-center gap-6">
        <Link href="/problems" className="flex items-center gap-2 hover:text-primary transition-colors text-sm font-medium">
          <List className="w-4 h-4" /> Problems
        </Link>
        <Link href="/contests" className="flex items-center gap-2 hover:text-primary transition-colors text-sm font-medium">
          <Trophy className="w-4 h-4" /> Contests
        </Link>
        <Link href="/leaderboard" className="flex items-center gap-2 hover:text-primary transition-colors text-sm font-medium">
          <Trophy className="w-4 h-4" /> Leaderboard
        </Link>
        {user && (
          <Link href="/submissions" className="flex items-center gap-2 hover:text-primary transition-colors text-sm font-medium">
            <FileText className="w-4 h-4" /> Submissions
          </Link>
        )}
        {!loading && (
          <>
            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-bold text-xs">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium">{user.username}</span>
                  {user.role === 'ADMIN' && (
                    <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full font-semibold">ADMIN</span>
                  )}
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full transition-all text-sm font-medium"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login" className="flex items-center gap-2 hover:text-primary transition-colors text-sm font-medium">
                  <LogIn className="w-4 h-4" /> Login
                </Link>
                <Link href="/register" className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-full transition-all text-sm font-medium">
                  Sign Up
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </nav>
  );
}
