import React, { useState, useEffect } from 'react';
import { Network, Lock, Unlock, Zap, Shield, Trophy } from 'lucide-react';
import { HistoryItem } from '../types';

interface SkillNode {
  id: string;
  name: string;
  description: string;
  icon: React.FC<{ className?: string }>;
  cost: number;
  unlocked: boolean;
  req?: string[]; // IDs of required skills
}

export const SkillTree: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [unlockedSkills, setUnlockedSkills] = useState<string[]>(['base']);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('fitlock_history');
      if (saved) setHistory(JSON.parse(saved));
      
      const savedSkills = localStorage.getItem('skill_tree_unlocked');
      if (savedSkills) setUnlockedSkills(JSON.parse(savedSkills));
    } catch (e) {}
  }, []);

  const totalReps = history.reduce((acc, curr) => acc + curr.repsVerified, 0);

  const skills: SkillNode[] = [
    { id: 'base', name: 'Foundation', description: 'Basic mechanics mastered.', icon: Shield, cost: 0, unlocked: true },
    { id: 'core', name: 'Core Stability', description: 'Improved plank hold and posture.', icon: Network, cost: 50, unlocked: unlockedSkills.includes('core'), req: ['base'] },
    { id: 'explosive', name: 'Explosive Power', description: 'Fast-twitch muscle activation.', icon: Zap, cost: 150, unlocked: unlockedSkills.includes('explosive'), req: ['core'] },
    { id: 'mastery', name: 'Form Mastery', description: 'Flawless execution.', icon: Trophy, cost: 500, unlocked: unlockedSkills.includes('mastery'), req: ['explosive'] },
  ];

  const handleUnlock = (skill: SkillNode) => {
    if (skill.unlocked || totalReps < skill.cost) return;
    
    // Check reqs
    if (skill.req && !skill.req.every(r => unlockedSkills.includes(r))) return;

    const newUnlocked = [...unlockedSkills, skill.id];
    setUnlockedSkills(newUnlocked);
    localStorage.setItem('skill_tree_unlocked', JSON.stringify(newUnlocked));
  };

  return (
    <div className="flex flex-col h-full bg-black text-white p-6 md:p-12 overflow-y-auto">
      <div className="mb-12">
        <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tighter mb-2">Skill Tree</h2>
        <div className="flex items-center gap-4 text-sm font-mono text-zinc-400">
          <span className="bg-zinc-900 px-3 py-1 border border-zinc-800 text-white font-black">{totalReps} EXP (Reps)</span>
          <span>Unlock abilities through consistent effort</span>
        </div>
      </div>

      <div className="relative flex flex-col items-center gap-12 max-w-2xl mx-auto w-full">
        {/* Simple vertical tree for now */}
        {skills.map((skill, index) => {
          const canUnlock = !skill.unlocked && totalReps >= skill.cost && (!skill.req || skill.req.every(r => unlockedSkills.includes(r)));
          const isLocked = !skill.unlocked;

          return (
            <React.Fragment key={skill.id}>
              {index > 0 && (
                <div className={`w-1 h-12 -my-6 z-0 ${unlockedSkills.includes(skill.req?.[0] || '') ? 'bg-orange-500' : 'bg-zinc-800'}`} />
              )}
              <div 
                className={`relative z-10 w-full p-6 border-2 flex items-center gap-6 transition-all ${
                  skill.unlocked ? 'border-orange-500 bg-orange-500/10' : 
                  canUnlock ? 'border-white bg-zinc-900 cursor-pointer hover:bg-zinc-800' : 
                  'border-zinc-900 bg-black opacity-50'
                }`}
                onClick={() => canUnlock && handleUnlock(skill)}
              >
                <div className={`w-16 h-16 shrink-0 flex items-center justify-center border-2 ${
                  skill.unlocked ? 'border-orange-500 text-orange-500 bg-orange-500/20' : 
                  canUnlock ? 'border-white text-white' : 
                  'border-zinc-800 text-zinc-600'
                }`}>
                  <skill.icon className="w-8 h-8" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className={`font-black uppercase tracking-widest text-lg ${skill.unlocked ? 'text-orange-500' : 'text-white'}`}>
                      {skill.name}
                    </h3>
                    {!skill.unlocked && (
                      <span className="text-xs font-mono font-bold bg-zinc-900 px-2 py-1 border border-zinc-800">
                        {skill.cost} EXP
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-mono text-zinc-400">{skill.description}</p>
                </div>
                <div>
                  {skill.unlocked ? (
                    <Unlock className="w-5 h-5 text-orange-500" />
                  ) : canUnlock ? (
                    <button className="text-xs font-black uppercase tracking-widest bg-white text-black px-4 py-2 hover:bg-zinc-200">
                      Unlock
                    </button>
                  ) : (
                    <Lock className="w-5 h-5 text-zinc-700" />
                  )}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
