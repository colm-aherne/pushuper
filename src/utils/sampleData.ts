import { AnalysisResult, SampleVideoOption } from '../types';

export const SAMPLE_VIDEOS: SampleVideoOption[] = [
  {
    id: 'sample-pushup-1',
    title: 'Pushups - Set 1 (Good Form with Slight Sag)',
    exercise: 'pushup',
    description: '10 rep set with strict bottom depth. Minor hip sagging on final 2 reps.',
    duration: '0:28',
    // Using reliable standard video samples
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    simulatedAnalysis: {
      id: 'analysis-sample-pushup-1',
      exercise: 'pushup',
      timestamp: new Date().toISOString(),
      videoName: 'Pushup Set 1.mp4',
      overallScore: 86,
      formRating: 'Good',
      totalReps: 10,
      validReps: 8,
      invalidReps: 2,
      postureMetrics: {
        spinalAlignment: 'Neutral (Reps 1-8), Slight Sag (Reps 9-10)',
        elbowDepthAngle: '84° at bottom (Full Range of Motion)',
        topExtension: 'Full Lockout',
        bodyControl: 'Controlled eccentric phase',
        tempoScore: '2.4s per rep (Optimal cadence)'
      },
      timestampedFeedback: [
        {
          id: 'm-1',
          timestampSec: 3,
          timestampFormatted: '0:03',
          repIndex: 1,
          status: 'good',
          title: 'Rep 1 - Perfect Mechanics',
          issue: 'Optimal spinal alignment and 82° elbow flex at bottom.',
          correction: 'Maintain this bracing technique throughout the set.'
        },
        {
          id: 'm-2',
          timestampSec: 8,
          timestampFormatted: '0:08',
          repIndex: 3,
          status: 'good',
          title: 'Rep 3 - Consistent Depth',
          issue: 'Chest reached within 2 inches of floor level.',
          correction: 'Great shoulder blade retraction.'
        },
        {
          id: 'm-3',
          timestampSec: 18,
          timestampFormatted: '0:18',
          repIndex: 8,
          status: 'warning',
          title: 'Rep 8 - Minor Flaring',
          issue: 'Elbows flared out to ~75° relative to torso.',
          correction: 'Tuck elbows at ~45° to protect shoulder joint during press.'
        },
        {
          id: 'm-4',
          timestampSec: 22,
          timestampFormatted: '0:22',
          repIndex: 9,
          status: 'error',
          title: 'Rep 9 - Hip Sagging Detected',
          issue: 'Lumbar spine collapsed into lordosis. Core bracing failed.',
          correction: 'Squeeze glutes and pull navel toward spine to maintain rigid plank.'
        },
        {
          id: 'm-5',
          timestampSec: 26,
          timestampFormatted: '0:26',
          repIndex: 10,
          status: 'error',
          title: 'Rep 10 - Incomplete Lockout',
          issue: 'Movement cut short before full arm extension at the apex.',
          correction: 'Press completely through shoulders until protraction.'
        }
      ],
      strengths: [
        'Excellent depth reaching below 90° elbow bend on almost every rep',
        'Strong eccentric control on the descent',
        'Consistent body line for the first 80% of the set'
      ],
      keyImprovements: [
        'Engage glutes and lower abs to prevent hip sag on reps 9 & 10',
        'Keep elbows angled inward at ~45° rather than flaring out',
        'Fully protract scapulae at the top of each rep'
      ],
      summaryText: 'Strong demonstration of pushup mechanics. Reps 1 through 8 met all clinical form criteria. Core fatigue caused mild hip sagging on the final two reps.'
    }
  },
  {
    id: 'sample-pullup-1',
    title: 'Pull-ups - Strict Bar Pulls',
    exercise: 'pullup',
    description: '8 rep strict pull-up set testing dead hang and chin elevation.',
    duration: '0:24',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    simulatedAnalysis: {
      id: 'analysis-sample-pullup-1',
      exercise: 'pullup',
      timestamp: new Date().toISOString(),
      videoName: 'Pullup Strict Set.mp4',
      overallScore: 92,
      formRating: 'Excellent',
      totalReps: 8,
      validReps: 8,
      invalidReps: 0,
      postureMetrics: {
        spinalAlignment: 'Neutral with slight hollow body posture',
        elbowDepthAngle: 'Full extension (175°) at bottom',
        topExtension: 'Chin cleared bar cleanly by 2 inches',
        bodyControl: 'Strict control, zero kipping',
        tempoScore: '2.8s per rep'
      },
      timestampedFeedback: [
        {
          id: 'pm-1',
          timestampSec: 2,
          timestampFormatted: '0:02',
          repIndex: 1,
          status: 'good',
          title: 'Rep 1 - Full Dead Hang Initiation',
          issue: 'Scapulae fully depressed before arm flex.',
          correction: 'Ideal starting position for lats engagement.'
        },
        {
          id: 'pm-2',
          timestampSec: 7,
          timestampFormatted: '0:07',
          repIndex: 3,
          status: 'good',
          title: 'Rep 3 - Clean Chin Clearance',
          issue: 'Chin surpassed bar height without neck reaching or strain.',
          correction: 'Drive elbows down toward hip bones.'
        },
        {
          id: 'pm-3',
          timestampSec: 15,
          timestampFormatted: '0:15',
          repIndex: 6,
          status: 'warning',
          title: 'Rep 6 - Slight Leg Swing',
          issue: 'Minor momentum generation with knees bending forward.',
          correction: 'Cross ankles and squeeze thighs together to lock lower body.'
        },
        {
          id: 'pm-4',
          timestampSec: 21,
          timestampFormatted: '0:21',
          repIndex: 8,
          status: 'good',
          title: 'Rep 8 - Controlled Negative',
          issue: 'Controlled 2-second descent into full dead hang.',
          correction: 'Excellent deceleration mechanics.'
        }
      ],
      strengths: [
        'Strict dead hang initiation on every rep without short-changing bottom ROM',
        'Clear chin height over the bar without neck reaching',
        'Solid lat engagement and smooth eccentric descent'
      ],
      keyImprovements: [
        'Keep legs braced straight or crossed to eliminate minor lower body swing'
      ],
      summaryText: 'Outstanding strict pull-up set. Full range of motion achieved from dead hang bottom to chin over bar top across all 8 repetitions.'
    }
  }
];
