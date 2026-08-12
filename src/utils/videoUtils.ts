/**
 * Extracts keyframe images from a Video HTML File or Blob at a set frame rate (e.g., 1 frame per second).
 * Returns an array of base64 JPEG data strings along with timestamps.
 */
export interface ExtractedFrame {
  timestampSec: number;
  timestampFormatted: string;
  base64Data: string; // JPEG base64 without prefix
}

export async function extractVideoFrames(
  videoFileOrBlob: File | Blob,
  maxFrames: number = 20,
  targetFps: number = 1
): Promise<{ frames: ExtractedFrame[]; durationSec: number }> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;

    const url = URL.createObjectURL(videoFileOrBlob);
    video.src = url;

    const frames: ExtractedFrame[] = [];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    video.onloadedmetadata = async () => {
      const duration = video.duration || 10;
      canvas.width = Math.min(video.videoWidth || 640, 640); // Cap size for bandwidth efficiency
      canvas.height = Math.min(video.videoHeight || 360, 360);

      // Calculate step time
      const frameInterval = Math.max(1 / targetFps, duration / maxFrames);
      let currentTime = 0;

      const captureNextFrame = () => {
        if (currentTime >= duration || frames.length >= maxFrames) {
          URL.revokeObjectURL(url);
          resolve({ frames, durationSec: duration });
          return;
        }

        video.currentTime = currentTime;
      };

      video.onseeked = () => {
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.6); // 60% quality jpeg
          const base64Data = dataUrl.split(',')[1];

          const minutes = Math.floor(currentTime / 60);
          const seconds = Math.floor(currentTime % 60);
          const formatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

          frames.push({
            timestampSec: Math.round(currentTime * 10) / 10,
            timestampFormatted: formatted,
            base64Data
          });
        }

        currentTime += frameInterval;
        captureNextFrame();
      };

      captureNextFrame();
    };

    video.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load video for frame extraction'));
    };
  });
}

/**
 * Formats seconds into MM:SS string
 */
export function formatTime(seconds: number): string {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}
