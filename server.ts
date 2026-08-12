import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Middleware for parsing JSON with increased limit for video frame payloads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Helper to initialize Gemini SDK safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey: apiKey || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'FormCheck AI Backend' });
});

// API Endpoint: Analyze Exercise Video
app.post('/api/analyze-exercise', async (req, res) => {
  try {
    const { exercise, frames, videoBase64, mimeType, userNotes } = req.body;

    if (!exercise) {
      return res.status(400).json({ error: 'Exercise type is required ("pushup" or "pullup")' });
    }

    const ai = getGeminiClient();

    // Prepare content parts for Gemini
    const contentsParts: any[] = [];

    // System / Analysis Context Instruction
    const exerciseRulesPrompt = exercise === 'pushup'
      ? `EXERCISE CRITERIA FOR PUSHUPS:
1. Spinal Alignment: Body must maintain a straight rigid line from shoulders to ankles.
2. Elbow Depth: At the bottom of the movement, the elbow joint angle should flex to 90 degrees or below (chest close to floor). Shorter depth counts as an invalid rep.
3. Top Lockout: Arms must achieve full lockout at the top of each repetition.`
      : exercise === 'pullup' ? `EXERCISE CRITERIA FOR PULL-UPS:
1. Dead Hang Start: Movement must initiate from a full arm extension at the bottom.
2. Chin Elevation: At the apex of the pull, the chin must clearly clear over the bar height.
3. Strict Body Control: Body should remain stable with minimal leg kicking.`
      : exercise === 'squat' ? `EXERCISE CRITERIA FOR SQUATS:
1. Depth: Hips must descend below the knee crease at the bottom (below parallel).
2. Upright Torso: Chest should remain up, avoid excessive forward lean.
3. Full Extension: Hips and knees fully locked out at the top of the movement.`
      : `EXERCISE CRITERIA FOR PLANK:
1. Straight Line: Body must maintain a perfectly straight line from head to heels.
2. Core Engagement: No sagging of the lower back or piking of the hips.
3. Duration: Verify the duration held with strict form. Return total valid time in seconds as 'validReps' (e.g. 30 for 30 seconds).`;

    const promptText = `You are a world-class Biomechanics Specialist and Strength & Conditioning Coach analyzing a video set of ${exercise.toUpperCase()}S.
User Notes: ${userNotes || 'None'}

${exerciseRulesPrompt}

Carefully evaluate the provided visual data over time:
1. Count the exact number of total reps performed.
2. Distinguish valid repetitions (meeting full range of motion & strict posture) from invalid repetitions (broken form, incomplete ROM, sagging/kipping).
3. Identify exact timestamp moments (in seconds) where form was executed exceptionally OR where specific biomechanical breakdowns occurred.
4. Provide structured, actionable feedback with specific correction cues.

Provide output in JSON format adhering strictly to the required schema.`;

    // Attach text prompt
    contentsParts.push({ text: promptText });

    // Attach video data or sequential frame images
    if (frames && Array.isArray(frames) && frames.length > 0) {
      frames.forEach((frame: { timestampSec: number; timestampFormatted: string; base64Data: string }) => {
        contentsParts.push({
          text: `[Frame at timestamp ${frame.timestampFormatted} (${frame.timestampSec}s)]`
        });
        contentsParts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: frame.base64Data,
          },
        });
      });
    } else if (videoBase64) {
      contentsParts.push({
        inlineData: {
          mimeType: mimeType || 'video/mp4',
          data: videoBase64,
        },
      });
    } else {
      return res.status(400).json({ error: 'No video data or keyframes provided for analysis.' });
    }

    // Response Schema Definition for Structured Output
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        overallScore: {
          type: Type.INTEGER,
          description: 'Overall form score from 0 to 100 based on strictness and consistency.',
        },
        formRating: {
          type: Type.STRING,
          description: 'Rating category: Excellent, Good, Needs Improvement, or Poor.',
        },
        totalReps: {
          type: Type.INTEGER,
          description: 'Total rep attempts detected in the set.',
        },
        validReps: {
          type: Type.INTEGER,
          description: 'Count of reps meeting full ROM and posture standards.',
        },
        invalidReps: {
          type: Type.INTEGER,
          description: 'Count of reps with form flaws or shortened ROM.',
        },
        postureMetrics: {
          type: Type.OBJECT,
          properties: {
            spinalAlignment: { type: Type.STRING, description: 'Evaluation of spine/hip posture.' },
            elbowDepthAngle: { type: Type.STRING, description: 'Evaluation of elbow bend depth / ROM at bottom.' },
            topExtension: { type: Type.STRING, description: 'Evaluation of top lockout or chin over bar.' },
            bodyControl: { type: Type.STRING, description: 'Evaluation of core stability, momentum, or kipping.' },
            tempoScore: { type: Type.STRING, description: 'Cadence and movement timing breakdown.' },
          },
          required: ['spinalAlignment', 'elbowDepthAngle', 'topExtension', 'bodyControl', 'tempoScore'],
        },
        timestampedFeedback: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              timestampSec: { type: Type.NUMBER, description: 'Exact timestamp in seconds.' },
              timestampFormatted: { type: Type.STRING, description: 'Timestamp formatted as M:SS.' },
              repIndex: { type: Type.INTEGER, description: 'Rep number if applicable.' },
              status: { type: Type.STRING, description: 'good, warning, or error.' },
              title: { type: Type.STRING, description: 'Short title for the observation.' },
              issue: { type: Type.STRING, description: 'Detailed visual observation.' },
              correction: { type: Type.STRING, description: 'Actionable biomechanical cue to fix or maintain.' },
            },
            required: ['timestampSec', 'timestampFormatted', 'status', 'title', 'issue', 'correction'],
          },
        },
        strengths: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '3 positive aspects of the set execution.',
        },
        keyImprovements: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '3 top priorities for form correction.',
        },
        summaryText: {
          type: Type.STRING,
          description: 'Comprehensive coaching summary of the entire set.',
        },
      },
      required: [
        'overallScore',
        'formRating',
        'totalReps',
        'validReps',
        'invalidReps',
        'postureMetrics',
        'timestampedFeedback',
        'strengths',
        'keyImprovements',
        'summaryText',
      ],
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: { parts: contentsParts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.2, // Low temperature for consistent analysis
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error('No analysis text returned from Gemini API.');
    }

    const parsedResult = JSON.parse(responseText);

    res.json({
      id: `analysis-${Date.now()}`,
      exercise,
      timestamp: new Date().toISOString(),
      ...parsedResult,
    });
  } catch (error: any) {
    console.error('Error analyzing exercise video:', error);
    res.status(500).json({
      error: 'Failed to complete video analysis.',
      details: error.message || String(error),
    });
  }
});

// Configure Vite or Static Production middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FormCheck AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
