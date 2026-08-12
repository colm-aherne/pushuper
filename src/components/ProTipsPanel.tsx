import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Lightbulb,
  Wind,
  ShieldAlert,
  Target,
  Timer,
  CheckSquare,
  Square,
  Copy,
  Check,
  Play,
  RotateCcw,
  Sparkles,
  Bookmark
} from 'lucide-react';
import { ExerciseType } from '../types';

interface ProTipsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeExercise: ExerciseType;
}

interface TipItem {
  id: string;
  category: 'breathing' | 'flaws' | 'setup' | 'recovery';
  title: string;
  description: string;
  cue: string;
}

const PUSHUP_TIPS: TipItem[] = [
  {
    id: 'push-breath-1',
    category: 'breathing',
    title: 'Eccentric Inhale / Concentric Exhale',
    description: 'Inhale through your nose during the 2-second descent to build intra-abdominal pressure. Forcefully exhale through tight lips when pushing past the sticking point.',
    cue: 'Inhale down (2s) → Exhale burst up (1s)',
  },
  {
    id: 'push-breath-2',
    category: 'breathing',
    title: 'Ribcage & Core Inflation',
    description: 'Do not let your lungs empty at the bottom position. Maintaining 20% air reserve at the chest depth protects shoulder capsule stability.',
    cue: 'Keep chest packed at the bottom',
  },
  {
    id: 'push-flaw-1',
    category: 'flaws',
    title: 'Preventing the 90° "T-Shape" Flare',
    description: 'Flaring elbows straight out to 90° puts extreme sheer force on the rotator cuff. Angle your elbows back at ~45° so your torso forms an arrowhead shape.',
    cue: 'Arrowhead shape (45° elbows), not T-shape',
  },
  {
    id: 'push-flaw-2',
    category: 'flaws',
    title: 'Fixing Lumbar Sag & Hip Dropping',
    description: 'Hips dipping before the chest is a sign of deactivated glutes and core. Squeeze your glutes together and lock your quads straight like a rigid plank.',
    cue: 'Glutes squeezed, quads locked, zero sag',
  },
  {
    id: 'push-setup-1',
    category: 'setup',
    title: 'Floor Screwing Torque',
    description: 'Plant your hands slightly wider than shoulder-width. Actively try to "screw" your palms outward into the floor to pack your lats and depress shoulders.',
    cue: 'Twist palms outward to lock lats',
  },
  {
    id: 'push-setup-2',
    category: 'setup',
    title: 'Protract at Top Lockout',
    description: 'At the very top of each rep, finish by pushing the floor away so your upper back gently rounds (scapular protraction). This engages the serratus anterior.',
    cue: 'Push floor away at full extension',
  },
  {
    id: 'push-recovery-1',
    category: 'recovery',
    title: 'Pec Minor & Wrist Decompression',
    description: 'Inter-set drill: Place palms behind hips and open chest upward for 15 seconds. Shake out wrists in flexion/extension to relieve forearms.',
    cue: '15s Chest opener + Wrist extension shakeout',
  },
];

const PULLUP_TIPS: TipItem[] = [
  {
    id: 'pull-breath-1',
    category: 'breathing',
    title: 'Dead-Hang Air Expansion',
    description: 'Take a deep belly inhale at the full bottom dead-hang to stretch the lats. Exhale aggressively as you drive your elbows down to clear the bar.',
    cue: 'Belly air at bottom → Sharp exhale over bar',
  },
  {
    id: 'pull-flaw-1',
    category: 'flaws',
    title: 'Eliminating Kipping & Leg Swinging',
    description: 'Swinging legs creates false momentum and robs lat engagement. Cross your ankles, bend knees 90°, and squeeze glutes to form a hollow body dish.',
    cue: 'Ankles crossed, hollow body, no kick',
  },
  {
    id: 'pull-flaw-2',
    category: 'flaws',
    title: 'Avoiding Shoulder Shrugging',
    description: 'Initiating the pull with bent arms causes biceps strain. Always depress your scapulae first (pull shoulders down away from ears) before bending elbows.',
    cue: 'Shoulders down first, elbows second',
  },
  {
    id: 'pull-setup-1',
    category: 'setup',
    title: 'Elbow Drive Intent',
    description: 'Instead of pulling yourself up with your hands, imagine driving your elbow points down toward your back pockets. This maximizes lat recruitment.',
    cue: 'Drive elbows to back pockets',
  },
  {
    id: 'pull-setup-2',
    category: 'setup',
    title: 'Full Dead-Hang Extension',
    description: 'Don’t cut the bottom short. Allow your shoulders to elevate naturally at the bottom of every rep to achieve full stretch and muscle fiber recruitment.',
    cue: 'Complete arm lockout at bottom',
  },
  {
    id: 'pull-recovery-1',
    category: 'recovery',
    title: 'Lat & Scapular Hang Stretch',
    description: 'Inter-set drill: Hang passively with light feet touching floor or perform 5 slow scapular pulls (shrugging shoulders down and up without bending elbows).',
    cue: '5 Scapular shrug pulls between sets',
  },
];

export const ProTipsPanel: React.FC<ProTipsPanelProps> = ({
  isOpen,
  onClose,
  activeExercise,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'breathing' | 'flaws' | 'setup' | 'recovery'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});

  // Inter-set rest timer
  const [restSeconds, setRestSeconds] = useState<number>(60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    let interval: any = null;
    if (timerRunning && restSeconds > 0) {
      interval = setInterval(() => {
        setRestSeconds((prev) => prev - 1);
      }, 1000);
    } else if (restSeconds === 0) {
      setTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [timerRunning, restSeconds]);

  const tips = activeExercise === 'pushup' ? PUSHUP_TIPS : PULLUP_TIPS;

  const filteredTips = tips.filter((t) => {
    if (activeTab === 'all') return true;
    return t.category === activeTab;
  });

  const handleCopyCue = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const togglePin = (id: string) => {
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleChecklist = (id: string) => {
    setChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainder = sec % 60;
    return `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md"
          />

          {/* Slide-out Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-lg bg-zinc-950 border-l border-zinc-900 shadow-2xl flex flex-col text-white"
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-zinc-900 bg-black flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white text-black flex items-center justify-center shrink-0">
                  <Lightbulb className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-black uppercase tracking-widest text-white">
                      Pro Form Tips
                    </h2>
                    <span className="text-[9px] font-mono font-bold bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-0.5 uppercase">
                      {activeExercise.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 font-medium mt-0.5">
                    Context-aware biomechanical cues for inter-set recovery.
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 text-zinc-500 hover:text-white transition-colors"
                title="Close Panel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Inter-set Rest Timer Box */}
            <div className="bg-black border-b border-zinc-900 p-4 px-6 flex items-center justify-between font-mono">
              <div className="flex items-center gap-3">
                <Timer className="w-4 h-4 text-zinc-400" />
                <div>
                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block">
                    INTER-SET REST TIMER
                  </span>
                  <span className="text-xl font-black text-white tabular-nums">
                    {formatTimer(restSeconds)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!timerRunning ? (
                  <button
                    onClick={() => setTimerRunning(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-zinc-200 transition-colors"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Start Rest</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setTimerRunning(false)}
                    className="px-3 py-1.5 border border-zinc-700 bg-zinc-900 text-white text-xs font-black uppercase tracking-widest hover:border-white transition-colors"
                  >
                    Pause
                  </button>
                )}

                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setRestSeconds(60);
                  }}
                  className="p-1.5 text-zinc-500 hover:text-white transition-colors"
                  title="Reset 60s"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Pre-Set Checklist Accordion / Quick Check */}
            <div className="p-4 px-6 bg-zinc-950 border-b border-zinc-900">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                  PRE-SET SETUP CHECKLIST
                </span>
                <span className="text-[10px] font-mono text-zinc-600">
                  {Object.values(checklist).filter(Boolean).length} / 3 COMPLETED
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 text-xs">
                {(activeExercise === 'pushup'
                  ? [
                      { id: 'c1', label: 'Hands at 1.2x shoulders with outward floor screwing' },
                      { id: 'c2', label: 'Glutes squeezed & lumbar spine flat (no belly dip)' },
                      { id: 'c3', label: 'Elbows angled 45° back on descent' },
                    ]
                  : [
                      { id: 'c1', label: 'Full bottom dead-hang lockout with lat stretch' },
                      { id: 'c2', label: 'Depress shoulders down away from ears first' },
                      { id: 'c3', label: 'Ankles crossed, hollow body dish, no kipping' },
                    ]
                ).map((item) => (
                  <label
                    key={item.id}
                    onClick={() => toggleChecklist(item.id)}
                    className="flex items-center gap-2.5 p-2 bg-black border border-zinc-900 hover:border-zinc-800 cursor-pointer text-zinc-300 font-sans transition-colors"
                  >
                    {checklist[item.id] ? (
                      <CheckSquare className="w-4 h-4 text-white shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-zinc-600 shrink-0" />
                    )}
                    <span className={checklist[item.id] ? 'line-through text-zinc-500' : ''}>
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1 p-3 px-6 bg-black border-b border-zinc-900 overflow-x-auto custom-scrollbar font-mono text-[10px] font-bold">
              {[
                { id: 'all', label: 'ALL TIPS' },
                { id: 'breathing', label: 'BREATHING', icon: Wind },
                { id: 'flaws', label: 'COMMON FLAWS', icon: ShieldAlert },
                { id: 'setup', label: 'SETUP', icon: Target },
                { id: 'recovery', label: 'RECOVERY', icon: Sparkles },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3 py-1.5 uppercase whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    activeTab === tab.id
                      ? 'bg-white text-black'
                      : 'text-zinc-500 hover:text-white border border-transparent'
                  }`}
                >
                  {tab.icon && <tab.icon className="w-3 h-3" />}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tips Content Scrollable Container */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {filteredTips.length === 0 ? (
                <p className="text-xs text-zinc-500 font-mono text-center py-8 uppercase">
                  No tips found for this category.
                </p>
              ) : (
                filteredTips.map((tip) => {
                  const isPinned = pinnedIds.includes(tip.id);
                  const isCopied = copiedId === tip.id;

                  return (
                    <div
                      key={tip.id}
                      className={`p-4 bg-black border transition-colors ${
                        isPinned ? 'border-white' : 'border-zinc-900 hover:border-zinc-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono font-bold px-2 py-0.5 uppercase bg-zinc-900 border border-zinc-800 text-zinc-400">
                            {tip.category}
                          </span>
                          <h3 className="text-xs font-black uppercase tracking-wider text-white">
                            {tip.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => togglePin(tip.id)}
                            className={`p-1.5 transition-colors ${
                              isPinned ? 'text-white' : 'text-zinc-600 hover:text-zinc-300'
                            }`}
                            title={isPinned ? 'Unpin Tip' : 'Pin Tip'}
                          >
                            <Bookmark className="w-3.5 h-3.5 fill-current" />
                          </button>
                          <button
                            onClick={() => handleCopyCue(tip.cue, tip.id)}
                            className="p-1.5 text-zinc-600 hover:text-white transition-colors"
                            title="Copy Cue"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-white" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-400 leading-relaxed font-sans mb-3">
                        {tip.description}
                      </p>

                      {/* Coaching Cue Box */}
                      <div className="bg-zinc-950 border border-zinc-800 p-2.5 flex items-center justify-between text-xs font-mono">
                        <div>
                          <span className="text-[8px] font-bold text-zinc-500 uppercase block">
                            QUICK CUE:
                          </span>
                          <span className="text-white font-bold text-[11px]">{tip.cue}</span>
                        </div>
                        {isCopied && (
                          <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                            COPIED!
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-zinc-900 bg-black text-[10px] font-mono text-zinc-600 flex justify-between items-center">
              <span>BIOMECHANICS GUIDE — {activeExercise.toUpperCase()}</span>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-white text-black font-black uppercase tracking-widest hover:bg-zinc-200 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
