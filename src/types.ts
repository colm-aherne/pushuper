export type ExerciseType = 'pushup' | 'pullup' | 'squat' | 'plank';

export type FormRating = 'Excellent' | 'Good' | 'Needs Improvement' | 'Poor';

export interface HistoryItem {
  id: string;
  exercise: ExerciseType;
  timestamp: string;
  repsVerified: number;
  minutesEarned: number;
}

export interface TimestampedMarker {
  id: string;
  timestampSec: number;
  timestampFormatted: string; // e.g. "0:14"
  repIndex?: number;
  status: 'good' | 'warning' | 'error';
  title: string;
  issue: string;
  correction: string;
}

export interface PostureMetrics {
  spinalAlignment: string; // e.g. "Neutral / Straight" | "Slight Sag at 0:14"
  elbowDepthAngle: string; // e.g. "82° (Full Depth)" | "105° (Shallow)"
  topExtension: string;    // e.g. "Full Lockout" | "Incomplete"
  bodyControl: string;     // e.g. "Strict Control" | "Excessive Kipping"
  tempoScore: string;       // e.g. "2.1s / rep (Controlled)"
}

export interface AnalysisResult {
  id: string;
  exercise: ExerciseType;
  timestamp: string; // ISO date string
  videoName?: string;
  videoUrl?: string; // Blob or sample URL
  overallScore: number; // 0 - 100
  formRating: FormRating;
  totalReps: number;
  validReps: number;
  invalidReps: number;
  postureMetrics: PostureMetrics;
  timestampedFeedback: TimestampedMarker[];
  strengths: string[];
  keyImprovements: string[];
  summaryText: string;
}

export interface SampleVideoOption {
  id: string;
  title: string;
  exercise: ExerciseType;
  description: string;
  duration: string;
  videoUrl: string;
  simulatedAnalysis: AnalysisResult;
}
