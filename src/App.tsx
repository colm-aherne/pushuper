import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { VideoUploader } from './components/VideoUploader';
import { VideoRecorder } from './components/VideoRecorder';
import { VideoPlayer } from './components/VideoPlayer';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { HistoryModal } from './components/HistoryModal';
import { ProTipsPanel } from './components/ProTipsPanel';
import { ExerciseType, AnalysisResult, TimestampedMarker, SampleVideoOption } from './types';
import { extractVideoFrames } from './utils/videoUtils';
import { Sparkles, Loader2, ArrowLeft, RotateCcw, Lightbulb, Activity, Dumbbell, Zap, Network } from 'lucide-react';
import { Dashboard as FitLockDashboard } from './fitlock/Dashboard';

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

import { FitLockStreakWidget } from './components/FitLockStreakWidget';
import { SkillTree } from './skilltree/SkillTree';

export default function App() {
  const [activeExercise, setActiveExercise] = useState<ExerciseType>('pushup');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  
  // Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Player State
  const [activeMarker, setActiveMarker] = useState<TimestampedMarker | null>(null);
  const [seekToTime, setSeekToTime] = useState<number | null>(null);

  // History & Pro Tips State
  const [history, setHistory] = useState<AnalysisResult[]>(() => {
    try {
      const saved = localStorage.getItem('formcheck_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isProTipsOpen, setIsProTipsOpen] = useState<boolean>(false);
  const [isFitLockOpen, setIsFitLockOpen] = useState<boolean>(false);
  const [isSkillTreeOpen, setIsSkillTreeOpen] = useState<boolean>(false);

  // Sync History to LocalStorage
  useEffect(() => {
    localStorage.setItem('formcheck_history', JSON.stringify(history));
  }, [history]);

  // Derived Stats
  const avgScore = history.length > 0 
    ? Math.round(history.reduce((acc, curr) => acc + curr.overallScore, 0) / history.length) 
    : null;

  const handleExerciseChange = (type: ExerciseType) => {
    setActiveExercise(type);
    setAnalysisResult(null);
    setError(null);
  };

  const handleVideoSelect = (file: File) => {
    setVideoFile(file);
    setVideoUrl(URL.createObjectURL(file));
    setAnalysisResult(null);
    setError(null);
  };

  const handleClearVideo = () => {
    setVideoFile(null);
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
    }
    setAnalysisResult(null);
    setError(null);
  };

  const handleSampleVideo = (option: SampleVideoOption) => {
    handleExerciseChange(option.exercise);
    setVideoUrl(option.videoUrl);
    setVideoFile(null); // It's a URL, not a local file
    setAnalysisResult(null);
    setError(null);
  };

  const handleRunAnalysis = async () => {
    if (!videoUrl && !videoFile) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const frames = await extractVideoFrames(videoUrl || URL.createObjectURL(videoFile!));

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exercise: activeExercise, frames }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze video');
      }

        const newResult = {
        ...data.analysis,
        id: `analysis-${Date.now()}`,
        timestamp: new Date().toISOString()
      };

      setAnalysisResult(newResult);
      setHistory(prev => [newResult, ...prev]);

    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
      setAnalysisResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleDeleteSession = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col relative pb-20">
      {/* Shadcn Integration: Replace some Header elements with Shadcn Buttons if needed, but keeping original Header for now */}
      <Header 
        activeExercise={activeExercise}
        onExerciseChange={handleExerciseChange}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenProTips={() => setIsProTipsOpen(true)}
        historyCount={history.length}
        avgScore={avgScore}
      />

      <div className="flex justify-center items-center p-4 gap-4 bg-zinc-950 border-b border-zinc-900">
        <FitLockStreakWidget />
      </div>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8 pb-24">
        {!videoUrl && !videoFile ? (
          <div className="flex flex-col gap-6">
            <VideoUploader onVideoSelect={handleVideoSelect} onSampleSelect={handleSampleVideo} />
            <VideoRecorder onRecordingComplete={handleVideoSelect} />
          </div>
        ) : (
          <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between bg-zinc-950 border border-zinc-900 p-2 sm:px-4">
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={handleClearVideo} className="text-zinc-400 hover:text-white rounded-none">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline font-bold uppercase tracking-widest text-xs">New Video</span>
                </Button>
                <div className="h-4 w-px bg-zinc-800" />
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                  {videoFile ? videoFile.name : 'Sample Reference Video'}
                </span>
              </div>
            </div>

            {/* Main Stage: Player + Analysis Side-by-Side */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Player & Controls */}
              <div className="xl:col-span-7 flex flex-col gap-4">
                <VideoPlayer 
                  videoUrl={videoUrl}
                  markers={analysisResult?.markers || []}
                  activeMarker={activeMarker}
                  onMarkerClick={(marker) => setSeekToTime(marker.timestampSec)}
                  seekToTime={seekToTime}
                />

                {/* Submit to AI Button or Loading State */}
                <div className="pt-2 flex flex-col items-center gap-4">
                  {isAnalyzing ? (
                    <div className="flex flex-col items-center gap-3 p-8 bg-black border border-zinc-800 w-full max-w-md text-center">
                      <Loader2 className="w-8 h-8 text-white animate-spin" />
                      <div>
                        <p className="text-xs font-black uppercase tracking-widest text-white">Gemini 3.6 Flash Processing</p>
                        <p className="text-[10px] font-mono text-zinc-500 uppercase mt-1">Analyzing Biomechanics...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <Button
                        onClick={handleRunAnalysis}
                        className="h-14 px-10 bg-white text-black hover:bg-zinc-200 font-black text-xs tracking-widest uppercase transition-colors rounded-none"
                      >
                        <Sparkles className="w-4 h-4 fill-current mr-3" />
                        Analyze Set Form with Gemini
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() => setIsProTipsOpen(true)}
                        className="h-14 px-6 border-zinc-800 bg-black text-zinc-300 hover:text-white hover:bg-zinc-900 font-black text-xs tracking-widest uppercase transition-colors rounded-none"
                      >
                        <Lightbulb className="w-4 h-4 mr-2" />
                        Review Pro Tips
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: AI Analysis Results */}
              <div className="xl:col-span-5 h-full">
                {error && (
                  <div className="p-4 border border-red-900/50 bg-red-950/20 text-red-400 text-xs font-mono mb-4">
                    <strong className="uppercase font-sans mr-2">Error:</strong>
                    {error}
                  </div>
                )}
                
                {analysisResult && (
                  <AnalysisDashboard 
                    result={analysisResult} 
                    onMarkerHover={setActiveMarker} 
                  />
                )}
                
                {!analysisResult && !error && !isAnalyzing && (
                  <div className="h-full min-h-[300px] border border-zinc-900 border-dashed bg-zinc-950/30 flex flex-col items-center justify-center text-center p-8 text-zinc-600">
                    <Activity className="w-8 h-8 mb-4 opacity-50" />
                    <p className="text-xs font-black uppercase tracking-widest mb-1 text-zinc-500">Awaiting Analysis</p>
                    <p className="text-[10px] font-mono leading-relaxed max-w-xs">
                      Run the AI model to generate a frame-by-frame biomechanical breakdown and interactive rep timeline.
                    </p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}
      </main>

      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onClearHistory={handleClearHistory}
        onDeleteSession={handleDeleteSession}
      />

      <ProTipsPanel
        isOpen={isProTipsOpen}
        onClose={() => setIsProTipsOpen(false)}
        activeExercise={activeExercise}
      />

      {/* Sticky Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 h-16 bg-black border-t border-zinc-900 flex justify-center z-50">
        <div className="flex w-full max-w-md h-full">
          <Button 
            variant="ghost" 
            className="flex-1 h-full rounded-none flex flex-col items-center justify-center gap-1 text-zinc-500 hover:text-white hover:bg-zinc-900 border-r border-zinc-900 transition-colors"
            onClick={() => { setIsFitLockOpen(false); setIsSkillTreeOpen(false); }}
          >
            <Activity className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase tracking-widest">FormCheck</span>
          </Button>
          
          <Dialog open={isFitLockOpen} onOpenChange={setIsFitLockOpen}>
            <DialogTrigger render={
              <Button 
                variant="ghost" 
                className="flex-1 h-full rounded-none flex flex-col items-center justify-center gap-1 text-zinc-500 hover:text-orange-500 hover:bg-orange-500/10 border-r border-zinc-900 transition-colors"
              >
                <Zap className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase tracking-widest">FitLock</span>
              </Button>
            } />
            <DialogContent className="max-w-6xl w-full h-[90vh] p-0 border-zinc-800 bg-black overflow-hidden rounded-none">
              <FitLockDashboard />
            </DialogContent>
          </Dialog>

          <Dialog open={isSkillTreeOpen} onOpenChange={setIsSkillTreeOpen}>
            <DialogTrigger render={
              <Button 
                variant="ghost" 
                className="flex-1 h-full rounded-none flex flex-col items-center justify-center gap-1 text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors"
              >
                <Network className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase tracking-widest">Skill Tree</span>
              </Button>
            } />
            <DialogContent className="max-w-6xl w-full h-[90vh] p-0 border-zinc-800 bg-black overflow-hidden rounded-none">
              <SkillTree />
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}

