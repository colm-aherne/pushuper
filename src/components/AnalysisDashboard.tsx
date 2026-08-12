import React, { useState } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronRight,
  ShieldCheck,
  RotateCcw,
  Flame,
  BarChart3,
  Activity,
  Maximize2
} from 'lucide-react';
import { AnalysisResult, TimestampedMarker } from '../types';

interface AnalysisDashboardProps {
  analysis: AnalysisResult;
  onMarkerClick: (marker: TimestampedMarker) => void;
  activeMarkerId?: string | null;
  onAnalyzeAnother: () => void;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  analysis,
  onMarkerClick,
  activeMarkerId,
  onAnalyzeAnother,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'good' | 'warning' | 'error'>('all');
  const [chartType, setChartType] = useState<'radar' | 'bar'>('radar');

  const filteredMarkers = analysis.timestampedFeedback.filter((m) => {
    if (filterStatus === 'all') return true;
    return m.status === filterStatus;
  });

  // Calculate dynamic 0-100 score for performance radar/bar chart
  const repAccuracy = Math.round(((analysis.validReps || 1) / (analysis.totalReps || 1)) * 100);

  const spinalScore = analysis.postureMetrics.spinalAlignment.toLowerCase().includes('sag') ||
                      analysis.postureMetrics.spinalAlignment.toLowerCase().includes('piking')
                        ? Math.max(60, analysis.overallScore - 15)
                        : Math.min(100, analysis.overallScore + 5);

  const romScore = analysis.postureMetrics.elbowDepthAngle.toLowerCase().includes('shallow') ||
                   analysis.postureMetrics.elbowDepthAngle.toLowerCase().includes('incomplete')
                     ? Math.max(55, analysis.overallScore - 20)
                     : Math.min(100, analysis.overallScore + 8);

  const extensionScore = analysis.postureMetrics.topExtension.toLowerCase().includes('incomplete') ||
                         analysis.postureMetrics.topExtension.toLowerCase().includes('partial')
                           ? Math.max(65, analysis.overallScore - 12)
                           : Math.min(100, analysis.overallScore + 6);

  const controlScore = analysis.postureMetrics.bodyControl.toLowerCase().includes('kipping') ||
                       analysis.postureMetrics.bodyControl.toLowerCase().includes('momentum')
                         ? Math.max(50, analysis.overallScore - 25)
                         : Math.min(100, analysis.overallScore + 4);

  const tempoScore = analysis.postureMetrics.tempoScore.toLowerCase().includes('unstable') ||
                     analysis.postureMetrics.tempoScore.toLowerCase().includes('rushed')
                       ? Math.max(60, analysis.overallScore - 10)
                       : Math.min(100, analysis.overallScore + 2);

  const chartData = [
    { metric: 'Range of Motion', shortLabel: 'ROM', Score: romScore, fullMark: 100 },
    { metric: 'Spinal Alignment', shortLabel: 'Alignment', Score: spinalScore, fullMark: 100 },
    { metric: 'Top Lockout', shortLabel: 'Lockout', Score: extensionScore, fullMark: 100 },
    { metric: 'Body Control', shortLabel: 'Control', Score: controlScore, fullMark: 100 },
    { metric: 'Speed Stability', shortLabel: 'Tempo', Score: tempoScore, fullMark: 100 },
    { metric: 'Rep Accuracy', shortLabel: 'Accuracy', Score: repAccuracy, fullMark: 100 },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-black border border-zinc-700 p-3 text-xs font-mono shadow-2xl">
          <p className="font-bold uppercase text-zinc-400">{data.payload.metric}</p>
          <p className="text-white font-black text-sm mt-1">
            SCORE: <span className="text-white">{data.value} / 100</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col gap-6 text-white">
      {/* Overview Top Scorecard */}
      <div className="bg-zinc-950 border border-zinc-900 p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-zinc-900 pb-6">
          {/* Score & Rating */}
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 bg-black border border-zinc-800 flex flex-col items-center justify-center shrink-0">
              <span className="text-3xl font-black font-mono tracking-tight text-white tabular-nums">
                {analysis.overallScore}
              </span>
              <span className="text-[9px] text-zinc-500 font-black uppercase tracking-widest mt-0.5">
                SCORE
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tighter uppercase text-white">
                  {analysis.formRating} Form
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-black uppercase font-mono bg-zinc-900 border border-zinc-800 text-zinc-400">
                  {analysis.exercise.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-medium leading-relaxed mt-1 max-w-xl">
                {analysis.summaryText}
              </p>
            </div>
          </div>

          {/* Rep Count Stats */}
          <div className="flex items-center gap-3 shrink-0 font-mono">
            <div className="px-4 py-3 bg-black border border-zinc-800 text-center min-w-[70px]">
              <div className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-1">TOTAL</div>
              <div className="text-2xl font-black text-white tabular-nums">{analysis.totalReps}</div>
            </div>

            <div className="px-4 py-3 bg-black border border-white text-center min-w-[70px]">
              <div className="text-[10px] text-black bg-white px-1 font-black uppercase tracking-widest mb-1">VALID</div>
              <div className="text-2xl font-black text-white tabular-nums flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>{analysis.validReps}</span>
              </div>
            </div>

            <div className="px-4 py-3 bg-black border border-zinc-800 text-center min-w-[70px]">
              <div className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-1">FLAWED</div>
              <div className="text-2xl font-black text-zinc-400 tabular-nums flex items-center justify-center gap-1">
                <AlertTriangle className="w-4 h-4 text-zinc-500" />
                <span>{analysis.invalidReps}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Posture Metrics Matrix Progress Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider">
              <span className="text-zinc-400">Spinal Alignment</span>
              <span className="text-white font-mono">{analysis.postureMetrics.spinalAlignment}</span>
            </div>
            <div className="h-1 bg-zinc-900 overflow-hidden">
              <div className="h-full bg-white" style={{ width: `${spinalScore}%` }} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider">
              <span className="text-zinc-400">Elbow Angle / ROM</span>
              <span className="text-white font-mono">{analysis.postureMetrics.elbowDepthAngle}</span>
            </div>
            <div className="h-1 bg-zinc-900 overflow-hidden">
              <div className="h-full bg-white" style={{ width: `${romScore}%` }} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider">
              <span className="text-zinc-400">Top Lockout</span>
              <span className="text-white font-mono">{analysis.postureMetrics.topExtension}</span>
            </div>
            <div className="h-1 bg-zinc-900 overflow-hidden">
              <div className="h-full bg-white" style={{ width: `${extensionScore}%` }} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider">
              <span className="text-zinc-400">Body Control</span>
              <span className="text-white font-mono">{analysis.postureMetrics.bodyControl}</span>
            </div>
            <div className="h-1 bg-zinc-900 overflow-hidden">
              <div className="h-full bg-white" style={{ width: `${controlScore}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Performance Visualizer Chart Section */}
      <div className="bg-zinc-950 border border-zinc-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-white" />
            <h3 className="text-xs font-black uppercase tracking-widest text-white">
              Biomechanical Performance Matrix
            </h3>
          </div>

          <div className="flex items-center border border-zinc-800 bg-black text-[10px] font-mono font-bold">
            <button
              onClick={() => setChartType('radar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 uppercase transition-colors ${
                chartType === 'radar' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'
              }`}
            >
              <Activity className="w-3 h-3" />
              <span>Radar</span>
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 uppercase transition-colors ${
                chartType === 'bar' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3 h-3" />
              <span>Bar Breakdown</span>
            </button>
          </div>
        </div>

        <div className="h-[280px] sm:h-[320px] w-full bg-black border border-zinc-900 p-4">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'radar' ? (
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                <PolarGrid stroke="#27272a" />
                <PolarAngleAxis
                  dataKey="shortLabel"
                  tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace', fontWeight: 700 }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#3f3f46" tick={{ fill: '#71717a', fontSize: 8 }} />
                <Radar
                  name="Form Score"
                  dataKey="Score"
                  stroke="#ffffff"
                  fill="#ffffff"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            ) : (
              <BarChart data={chartData} margin={{ top: 20, right: 20, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  stroke="#71717a"
                  tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'monospace', fontWeight: 700 }}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke="#71717a"
                  tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Score" fill="#ffffff" radius={[2, 2, 0, 0]} barSize={36} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Timestamped Form Markers Section */}
      <div className="bg-zinc-950 border border-zinc-900 p-6 shadow-2xl flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-white" />
            <h3 className="text-xs font-black uppercase tracking-widest text-white">
              Real-Time AI Biomechanical Feedback
            </h3>
            <span className="text-[10px] text-zinc-500 font-mono uppercase">
              ({analysis.timestampedFeedback.length} events)
            </span>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center border border-zinc-800 bg-black text-[10px] font-mono font-bold">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 uppercase transition-colors ${
                filterStatus === 'all' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterStatus('good')}
              className={`px-3 py-1.5 uppercase transition-colors ${
                filterStatus === 'good' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'
              }`}
            >
              Good
            </button>
            <button
              onClick={() => setFilterStatus('warning')}
              className={`px-3 py-1.5 uppercase transition-colors ${
                filterStatus === 'warning' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'
              }`}
            >
              Warnings
            </button>
            <button
              onClick={() => setFilterStatus('error')}
              className={`px-3 py-1.5 uppercase transition-colors ${
                filterStatus === 'error' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'
              }`}
            >
              Errors
            </button>
          </div>
        </div>

        {/* Marker Items List */}
        <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1 custom-scrollbar">
          {filteredMarkers.length === 0 ? (
            <p className="text-xs text-zinc-500 py-8 text-center font-mono uppercase">
              No events recorded for current filter.
            </p>
          ) : (
            filteredMarkers.map((marker, idx) => {
              const isActive = marker.id === activeMarkerId;
              const isHighlightAlert = idx === 0 && marker.status !== 'good';

              if (isHighlightAlert) {
                return (
                  <div
                    key={marker.id}
                    onClick={() => onMarkerClick(marker)}
                    className="p-4 border border-white bg-white text-black cursor-pointer transition-transform hover:scale-[1.005]"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-black">
                        ALERT — {marker.title}
                      </span>
                      <span className="text-[10px] font-mono font-bold">{marker.timestampFormatted}</span>
                    </div>
                    <p className="text-xs font-bold leading-tight mt-1">
                      {marker.issue}
                    </p>
                    <p className="text-xs font-medium text-zinc-800 mt-2 border-t border-zinc-300 pt-1.5">
                      <strong>Correction:</strong> {marker.correction}
                    </p>
                  </div>
                );
              }

              return (
                <div
                  key={marker.id}
                  onClick={() => onMarkerClick(marker)}
                  className={`group p-4 border transition-colors cursor-pointer flex items-start gap-4 ${
                    isActive
                      ? 'bg-zinc-900 border-white'
                      : 'bg-black hover:bg-zinc-900 border-zinc-800'
                  }`}
                >
                  {/* Timestamp Tag */}
                  <div className="flex flex-col items-center shrink-0">
                    <span className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 text-white text-xs font-mono font-bold">
                      {marker.timestampFormatted}
                    </span>
                    {marker.repIndex !== undefined && (
                      <span className="text-[9px] text-zinc-500 font-mono uppercase mt-1">
                        REP #{marker.repIndex}
                      </span>
                    )}
                  </div>

                  {/* Feedback Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black uppercase tracking-wider text-white truncate">
                        {marker.title}
                      </h4>
                      <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase">
                        {marker.status}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                      {marker.issue}
                    </p>

                    <div className="mt-2 text-[11px] bg-zinc-950 border border-zinc-800 p-2.5 text-zinc-400 font-sans">
                      <span className="font-mono text-[9px] font-bold text-zinc-500 uppercase block mb-0.5">
                        COACHING CUE:
                      </span>
                      {marker.correction}
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-white transition-colors shrink-0 self-center" />
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Strengths & Priorities Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-zinc-950 border border-zinc-900 p-6 shadow-2xl">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-4 mb-4">
            <ShieldCheck className="w-4 h-4 text-white" />
            <h3 className="text-xs font-black uppercase tracking-widest text-white">
              Biomechanical Strengths
            </h3>
          </div>
          <ul className="space-y-3">
            {analysis.strengths.map((str, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs text-zinc-300 leading-relaxed">
                <span className="text-zinc-600 font-mono font-bold shrink-0">0{idx + 1}.</span>
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Priorities for Improvement */}
        <div className="bg-zinc-950 border border-zinc-900 p-6 shadow-2xl">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-4 mb-4">
            <Flame className="w-4 h-4 text-white" />
            <h3 className="text-xs font-black uppercase tracking-widest text-white">
              Movement Priorities
            </h3>
          </div>
          <ul className="space-y-3">
            {analysis.keyImprovements.map((imp, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs text-zinc-300 leading-relaxed">
                <span className="text-zinc-600 font-mono font-bold shrink-0">0{idx + 1}.</span>
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Action Footer Button */}
      <div className="flex justify-end pt-2">
        <button
          onClick={onAnalyzeAnother}
          className="flex items-center gap-2 border border-zinc-700 bg-black text-white px-8 py-3.5 font-black uppercase text-xs tracking-widest hover:border-white transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Analyze Another Set</span>
        </button>
      </div>
    </div>
  );
};


