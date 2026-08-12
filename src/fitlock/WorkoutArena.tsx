import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, X, Play, Loader2, Target, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ExerciseType } from '../types';

interface WorkoutArenaProps {
  onClose: () => void;
  onEarnMinutes: (minutes: number, exercise: ExerciseType, reps: number) => void;
}

const EXERCISE_CONFIG: Record<ExerciseType, { label: string; target: number; mins: number; unit: string }> = {
  pushup: { label: 'Pushups', target: 5, mins: 10, unit: 'reps' },
  pullup: { label: 'Pull-ups', target: 3, mins: 15, unit: 'reps' },
  squat: { label: 'Squats', target: 10, mins: 10, unit: 'reps' },
  plank: { label: 'Plank', target: 30, mins: 5, unit: 'sec' },
};

export const WorkoutArena: React.FC<WorkoutArenaProps> = ({ onClose, onEarnMinutes }) => {
  const [exercise, setExercise] = useState<ExerciseType>('pushup');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isMockMode, setIsMockMode] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const framesRef = useRef<{ timestampSec: number; timestampFormatted: string; base64Data: string }[]>([]);
  const captureIntervalRef = useRef<any>(null);
  const recordStartRef = useRef<number>(0);

  // Status overlay
  const [statusMsg, setStatusMsg] = useState('Camera Ready');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    // Start camera on mount
    startCamera();
    return () => {
      stopCamera();
      stopRecording();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
      setErrorMsg(null);
    } catch (err) {
      console.error('Camera access denied:', err);
      setErrorMsg('Camera permission denied. Use Mock Mode to simulate.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const captureFrame = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    
    // Convert to base64, dropping the data URL prefix
    const dataUrl = canvas.toDataURL('image/jpeg', 0.5);
    const base64Data = dataUrl.split(',')[1];
    
    const elapsedSec = (Date.now() - recordStartRef.current) / 1000;
    const formatted = `0:${Math.floor(elapsedSec).toString().padStart(2, '0')}`;

    framesRef.current.push({
      timestampSec: parseFloat(elapsedSec.toFixed(1)),
      timestampFormatted: formatted,
      base64Data,
    });
  };

  const startRecording = () => {
    if (!isMockMode && !streamRef.current) {
      setErrorMsg('Camera not active.');
      return;
    }
    framesRef.current = [];
    recordStartRef.current = Date.now();
    setIsRecording(true);
    setStatusMsg('Recording & Tracking Form...');
    setErrorMsg(null);

    if (!isMockMode) {
      // Capture 1 frame per second
      captureIntervalRef.current = setInterval(() => {
        captureFrame();
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (captureIntervalRef.current) {
      clearInterval(captureIntervalRef.current);
      captureIntervalRef.current = null;
    }
    setIsRecording(false);
  };

  const finishSetAndAnalyze = async () => {
    stopRecording();
    setIsVerifying(true);
    setStatusMsg('Verifying Form with Gemini AI...');
    setErrorMsg(null);

    const config = EXERCISE_CONFIG[exercise];

    if (isMockMode) {
      // Simulate network request
      await new Promise((res) => setTimeout(res, 2000));
      setIsVerifying(false);
      onEarnMinutes(config.mins, exercise, config.target);
      return;
    }

    try {
      const response = await fetch('/api/analyze-exercise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exercise,
          frames: framesRef.current,
        }),
      });

      const data = await response.json();
      setIsVerifying(false);

      if (!response.ok) {
        throw new Error(data.error || 'Failed to verify');
      }

      // Check valid reps
      const validReps = data.validReps || 0;
      if (validReps >= config.target) {
        onEarnMinutes(config.mins, exercise, validReps);
      } else {
        setErrorMsg(`AI Detected ${validReps}/${config.target} valid ${config.unit}. Keep strict form and try again.`);
        setStatusMsg('Verification Failed');
      }
    } catch (err: any) {
      setIsVerifying(false);
      setErrorMsg(err.message || 'Error communicating with AI server.');
      setStatusMsg('Error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col font-sans text-white">
      {/* Header */}
      <div className="p-6 flex items-center justify-between border-b border-zinc-900 bg-zinc-950">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-white" />
          <h2 className="text-sm font-black uppercase tracking-widest text-white">FitLock Verification</h2>
        </div>
        <button onClick={onClose} className="p-2 text-zinc-500 hover:text-white transition-colors">
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        {/* Sidebar Controls */}
        <div className="w-full md:w-80 border-r border-zinc-900 bg-zinc-950 p-6 flex flex-col gap-6 overflow-y-auto">
          <div>
            <h3 className="text-[10px] font-mono font-bold uppercase text-zinc-500 tracking-widest mb-3">Select Mission</h3>
            <div className="flex flex-col gap-2">
              {(Object.keys(EXERCISE_CONFIG) as ExerciseType[]).map((type) => {
                const conf = EXERCISE_CONFIG[type];
                return (
                  <button
                    key={type}
                    onClick={() => !isRecording && setExercise(type)}
                    disabled={isRecording}
                    className={`flex items-center justify-between p-4 border transition-colors ${
                      exercise === type ? 'border-white bg-zinc-900' : 'border-zinc-800 bg-black hover:border-zinc-600'
                    } ${isRecording ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span className="font-bold text-xs uppercase tracking-wider">{conf.label}</span>
                    <div className="text-right">
                      <div className="text-[10px] font-mono text-zinc-400 uppercase">{conf.target} {conf.unit}</div>
                      <div className="text-xs font-black text-white">+{conf.mins} MIN</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-auto flex flex-col gap-3">
             <label className="flex items-center gap-2 text-xs font-mono text-zinc-400 cursor-pointer">
              <input
                type="checkbox"
                checked={isMockMode}
                onChange={(e) => setIsMockMode(e.target.checked)}
                disabled={isRecording || isVerifying}
                className="bg-black border-zinc-700 rounded-sm focus:ring-0 focus:ring-offset-0 text-white"
              />
              Mock Mode (Bypass Camera)
            </label>

            {!isRecording && !isVerifying ? (
              <button
                onClick={startRecording}
                className="w-full py-4 bg-white text-black font-black text-xs uppercase tracking-widest flex justify-center items-center gap-2 hover:bg-zinc-200 transition-colors"
              >
                <Camera className="w-4 h-4 fill-current" />
                Start Set
              </button>
            ) : isRecording ? (
              <button
                onClick={finishSetAndAnalyze}
                className="w-full py-4 border border-zinc-700 bg-black text-white font-black text-xs uppercase tracking-widest flex justify-center items-center gap-2 hover:border-white transition-colors animate-pulse"
              >
                <Target className="w-4 h-4" />
                Finish Set & Verify
              </button>
            ) : (
              <button
                disabled
                className="w-full py-4 bg-zinc-900 text-zinc-500 font-black text-xs uppercase tracking-widest flex justify-center items-center gap-2"
              >
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing AI...
              </button>
            )}
          </div>
        </div>

        {/* Camera Stage */}
        <div className="flex-1 bg-black relative flex items-center justify-center p-6">
          <div className="absolute top-6 left-6 z-10">
             <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-950 border border-zinc-800">
               {isRecording && <div className="w-2 h-2 rounded-full bg-white animate-pulse" />}
               <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-300">
                 {statusMsg}
               </span>
             </div>
          </div>

          {errorMsg && (
            <div className="absolute top-6 right-6 z-10 max-w-sm">
              <div className="flex items-start gap-3 p-4 bg-black border border-zinc-700">
                <AlertTriangle className="w-4 h-4 text-white shrink-0 mt-0.5" />
                <p className="text-xs font-mono text-white leading-relaxed">{errorMsg}</p>
              </div>
            </div>
          )}

          {isMockMode ? (
            <div className="w-full h-full max-w-3xl aspect-video border border-zinc-800 bg-zinc-950 flex flex-col items-center justify-center text-zinc-600 space-y-4">
              <Camera className="w-12 h-12" />
              <p className="text-xs font-mono uppercase tracking-widest">Mock Mode Active</p>
            </div>
          ) : (
             <video
               ref={videoRef}
               autoPlay
               playsInline
               muted
               className="w-full h-full max-w-5xl object-contain border border-zinc-800 bg-zinc-950"
             />
          )}

          {/* Target HUD Overlay when recording */}
          {isRecording && (
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
               <div className="w-[60%] h-[80%] border border-white/20 relative">
                 <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-white" />
                 <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-white" />
                 <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-white" />
                 <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-white" />
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
