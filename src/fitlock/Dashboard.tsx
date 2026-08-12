import React, { useState, useEffect } from 'react';
import { Play, Shield, Dumbbell, History, Zap, Lock, Unlock } from 'lucide-react';
import { HistoryItem } from '../types';
import { WorkoutArena } from './WorkoutArena';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';

export const Dashboard: React.FC = () => {
  const [screenTimeSec, setScreenTimeSec] = useState<number>(0);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('fitlock_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isArenaOpen, setIsArenaOpen] = useState(false);
  const [showRewardAnimation, setShowRewardAnimation] = useState<{ amount: number } | null>(null);

  // Timer Countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setScreenTimeSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Save history
  useEffect(() => {
    localStorage.setItem('fitlock_history', JSON.stringify(history));
    window.dispatchEvent(new Event('fitlock_history_updated'));
  }, [history]);

  const handleEarnMinutes = (minutes: number, exercise: string, reps: number) => {
    setIsArenaOpen(false);
    
    // Add time
    setScreenTimeSec((prev) => prev + minutes * 60);

    // Save history
    const newItem: HistoryItem = {
      id: `hist-${Date.now()}`,
      exercise: exercise as any,
      timestamp: new Date().toISOString(),
      repsVerified: reps,
      minutesEarned: minutes,
    };
    setHistory((prev) => [newItem, ...prev]);

    // Show animation
    setShowRewardAnimation({ amount: minutes });
    setTimeout(() => setShowRewardAnimation(null), 3000);
  };

  const isLocked = screenTimeSec <= 0;

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col relative">
      {/* Top Header */}
      <header className="p-6 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white text-black flex items-center justify-center">
            <Shield className="w-4 h-4 fill-current" />
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-widest leading-none">FitLock</h1>
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Screen Allowance</span>
          </div>
        </div>

        <button
          onClick={() => setIsArenaOpen(true)}
          className="flex items-center gap-2 px-4 py-2 border border-zinc-700 bg-black text-white hover:border-white transition-colors text-xs font-black uppercase tracking-widest"
        >
          <Dumbbell className="w-4 h-4" />
          <span className="hidden sm:inline">Earn Time</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-6 flex flex-col gap-8 md:gap-16 justify-center">
        {/* Time Balance Hero */}
        <div className={`flex flex-col items-center justify-center text-center py-16 transition-colors border-2 ${isLocked ? 'border-white bg-white text-black' : 'border-zinc-900 bg-black text-white'}`}>
          <div className="flex items-center gap-2 mb-6">
            {isLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-inherit">
              Social Media Status: {isLocked ? 'LOCKED' : 'ACTIVE'}
            </span>
          </div>
          <div className="text-8xl md:text-[140px] font-black tracking-tighter leading-none tabular-nums flex items-end">
            {formatTime(screenTimeSec)}
          </div>
          {isLocked && (
            <p className="mt-8 text-xs font-bold uppercase tracking-widest text-black">
              Allowance exhausted. Complete an exercise to restore access.
            </p>
          )}
        </div>

        {/* Recent Activity */}
        <div className="w-full max-w-2xl mx-auto border border-zinc-900 bg-zinc-950 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
              <History className="w-4 h-4" />
              Recent Activity
            </h3>
            <span className="text-[10px] font-mono text-zinc-500 uppercase">{history.length} Entries</span>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-2">
            {history.length === 0 ? (
              <p className="text-xs font-mono text-zinc-600 text-center py-8">No activity found. Get to work.</p>
            ) : (
              history.map((item) => (
                <div key={item.id} className="p-4 bg-black border border-zinc-900 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider mb-1">
                      {item.repsVerified}x {item.exercise}
                    </h4>
                    <p className="text-[10px] font-mono text-zinc-500">
                      {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-white px-2 py-1 bg-zinc-900">
                      +{item.minutesEarned} MIN
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Overlays */}
      <AnimatePresence>
        {showRewardAnimation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.1, y: -50 }}
            className="fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[110] bg-white text-black px-12 py-8 border-4 border-black shadow-2xl flex flex-col items-center text-center"
          >
            <Zap className="w-12 h-12 fill-current mb-4" />
            <h2 className="text-4xl font-black uppercase tracking-tighter mb-2">Unlocked!</h2>
            <p className="text-lg font-mono font-bold">+{showRewardAnimation.amount} Minutes Added</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isArenaOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 z-[150]"
          >
             <WorkoutArena
               onClose={() => setIsArenaOpen(false)}
               onEarnMinutes={handleEarnMinutes}
             />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
