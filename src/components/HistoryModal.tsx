import React from 'react';
import { X, History, Trash2, ChevronRight } from 'lucide-react';
import { AnalysisResult } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: AnalysisResult[];
  onSelectSession: (session: AnalysisResult) => void;
  onClearHistory: () => void;
  onDeleteSession: (id: string) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onSelectSession,
  onClearHistory,
  onDeleteSession,
}) => {
  if (!isOpen) return null;

  const totalValidReps = history.reduce((acc, curr) => acc + (curr.validReps || 0), 0);
  const avgScore = history.length > 0
    ? Math.round(history.reduce((acc, curr) => acc + curr.overallScore, 0) / history.length)
    : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-950 border border-zinc-900 max-w-2xl w-full p-6 text-white shadow-2xl flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-white" />
            <h2 className="text-sm font-black uppercase tracking-widest text-white">Workout Form History</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-500 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Performance Summary Stats */}
        {history.length > 0 && (
          <div className="grid grid-cols-3 gap-3 my-4 py-3 bg-black border border-zinc-900 px-4">
            <div>
              <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase block tracking-widest">ANALYZED SETS</span>
              <span className="text-base font-mono font-black text-white">{history.length}</span>
            </div>
            <div>
              <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase block tracking-widest">AVG FORM SCORE</span>
              <span className="text-base font-mono font-black text-white">{avgScore}%</span>
            </div>
            <div>
              <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase block tracking-widest">TOTAL VALID REPS</span>
              <span className="text-base font-mono font-black text-white">{totalValidReps}</span>
            </div>
          </div>
        )}

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto space-y-3 py-2 pr-1 custom-scrollbar">
          {history.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 font-mono text-xs uppercase">
              No previous analysis sessions saved yet.
            </div>
          ) : (
            history.map((session) => (
              <div
                key={session.id}
                className="group p-4 bg-black hover:bg-zinc-900 border border-zinc-900 hover:border-zinc-700 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                onClick={() => {
                  onSelectSession(session);
                  onClose();
                }}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 flex flex-col items-center justify-center shrink-0 font-mono">
                    <span className="text-xs font-black text-white">{session.overallScore}</span>
                    <span className="text-[8px] font-bold text-zinc-500">SCORE</span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-wider text-white">
                        {session.exercise} — {session.formRating} Form
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        {new Date(session.timestamp).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                      {session.validReps} of {session.totalReps} valid reps • {session.summaryText}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="p-1.5 text-zinc-600 hover:text-white transition-colors"
                    title="Delete Session"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-white" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        {history.length > 0 && (
          <div className="border-t border-zinc-900 pt-4 mt-2 flex justify-between items-center">
            <button
              onClick={onClearHistory}
              className="text-xs text-zinc-500 hover:text-white font-mono font-bold uppercase tracking-widest"
            >
              Clear History
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-zinc-200 transition-colors"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

