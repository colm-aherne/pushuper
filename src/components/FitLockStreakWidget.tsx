import React, { useState, useEffect } from 'react';
import { Flame } from 'lucide-react';
import { HistoryItem } from '../types';

export const FitLockStreakWidget: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const loadHistory = () => {
    try {
      const saved = localStorage.getItem('fitlock_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch {
      setHistory([]);
    }
  };

  useEffect(() => {
    loadHistory();
    const onUpdate = () => loadHistory();
    window.addEventListener('fitlock_history_updated', onUpdate);
    return () => window.removeEventListener('fitlock_history_updated', onUpdate);
  }, []);

  // Calculate streak
  const getLocalDateString = (d: Date) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const activeDates = new Set(
    history
      .filter(item => item.minutesEarned > 0)
      .map(item => getLocalDateString(new Date(item.timestamp)))
  );

  let currentStreak = 0;
  let d = new Date();
  
  // Check if today is active
  const todayStr = getLocalDateString(d);
  if (activeDates.has(todayStr)) {
    currentStreak++;
    d.setDate(d.getDate() - 1); // move to yesterday
  } else {
    d.setDate(d.getDate() - 1);
  }

  // Count backwards
  while (activeDates.has(getLocalDateString(d))) {
    currentStreak++;
    d.setDate(d.getDate() - 1);
  }

  // Generate last 7 days for visual display
  const last7Days = [];
  const iterDate = new Date();
  iterDate.setDate(iterDate.getDate() - 6);
  
  for (let i = 0; i < 7; i++) {
    const dateStr = getLocalDateString(iterDate);
    const dayName = iterDate.toLocaleDateString('en-US', { weekday: 'short' });
    last7Days.push({
      dateStr,
      dayName: dayName[0], // S, M, T...
      isActive: activeDates.has(dateStr)
    });
    iterDate.setDate(iterDate.getDate() + 1);
  }

  return (
    <div className="flex items-center gap-4 bg-zinc-950 border border-zinc-800 px-4 h-10 shrink-0">
      <div className="flex items-center gap-2 pr-4 border-r border-zinc-800">
        <Flame className={`w-4 h-4 ${currentStreak > 0 ? 'text-orange-500 fill-orange-500' : 'text-zinc-600'}`} />
        <span className="text-xs font-black uppercase tracking-widest text-white">
          {currentStreak} <span className="text-zinc-500 font-mono">DAY{currentStreak !== 1 ? 'S' : ''}</span>
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        {last7Days.map((day, i) => (
          <div key={day.dateStr} className="flex flex-col items-center justify-center group relative cursor-help">
            <div className={`w-5 h-5 flex items-center justify-center rounded border ${day.isActive ? 'border-orange-500/30 bg-orange-500/10' : 'border-zinc-800 bg-black'}`}>
               {day.isActive && <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />}
            </div>
            {/* Tooltip on hover */}
            <div className="absolute top-full mt-2 hidden group-hover:block px-2 py-1 bg-black border border-zinc-800 text-[10px] font-bold text-zinc-400 whitespace-nowrap z-50 uppercase shadow-xl">
              {day.dayName}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
