import React from 'react';
import { Activity, History, Dumbbell, Lightbulb } from 'lucide-react';
import { ExerciseType } from '../types';

interface HeaderProps {
  activeExercise: ExerciseType;
  onExerciseChange: (type: ExerciseType) => void;
  onOpenHistory: () => void;
  onOpenProTips: () => void;
  historyCount: number;
  avgScore: number | null;
}

export const Header: React.FC<HeaderProps> = ({
  activeExercise,
  onExerciseChange,
  onOpenHistory,
  onOpenProTips,
  historyCount,
  avgScore,
}) => {
  return (
    <header className="h-16 flex items-center justify-between px-4 sm:px-8 border-b border-zinc-900 bg-black sticky top-0 z-40">
      {/* Brand Title */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-white flex items-center justify-center shrink-0">
          <div className="w-4 h-4 bg-black rotate-45" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-black tracking-tighter uppercase text-white">
              FormCheck AI
            </h1>
            <span className="hidden md:inline-block text-[10px] font-bold bg-zinc-900 px-2 py-0.5 rounded text-zinc-400 border border-zinc-800 uppercase tracking-widest">
              GEMINI 3.6 ACTIVE
            </span>
          </div>
        </div>
      </div>

      {/* Center: Exercise Switcher */}
      <div className="flex items-center gap-1 bg-zinc-950 p-1 border border-zinc-800">
        <button
          onClick={() => onExerciseChange('pushup')}
          className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 text-xs font-black uppercase tracking-widest transition-colors ${
            activeExercise === 'pushup'
              ? 'bg-white text-black'
              : 'text-zinc-500 hover:text-white'
          }`}
        >
          <Dumbbell className="w-3.5 h-3.5" />
          <span>Pushups</span>
        </button>
        <button
          onClick={() => onExerciseChange('pullup')}
          className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 text-xs font-black uppercase tracking-widest transition-colors ${
            activeExercise === 'pullup'
              ? 'bg-white text-black'
              : 'text-zinc-500 hover:text-white'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Pull-ups</span>
        </button>
      </div>

      {/* Right Stats, Pro Tips & History */}
      <div className="flex items-center gap-2 sm:gap-3">
        {avgScore !== null && (
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-zinc-950 border border-zinc-900 text-right">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              AVG FORM
            </span>
            <span className="text-xs font-black font-mono text-white">
              {avgScore}%
            </span>
          </div>
        )}

        <button
          onClick={onOpenProTips}
          className="flex items-center gap-2 px-3.5 py-1.5 border border-zinc-800 bg-zinc-950 text-white hover:border-white text-xs font-black uppercase tracking-widest transition-colors"
          title="Open Exercise Pro Tips"
        >
          <Lightbulb className="w-3.5 h-3.5 text-white" />
          <span className="hidden sm:inline">PRO TIPS</span>
        </button>

        <button
          onClick={onOpenHistory}
          className="flex items-center gap-2 px-3.5 py-1.5 border border-zinc-700 bg-black text-white hover:border-white text-xs font-black uppercase tracking-widest transition-colors"
          title="View Workout History"
        >
          <History className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden sm:inline">HISTORY</span>
          {historyCount > 0 && (
            <span className="px-1.5 py-0.2 text-[10px] bg-white text-black font-black font-mono">
              {historyCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};


