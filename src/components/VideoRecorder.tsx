import React, { useRef, useState, useEffect } from 'react';
import { Camera, Square, RefreshCw, Check, Video, AlertCircle } from 'lucide-react';
import { formatTime } from '../utils/videoUtils';

interface VideoRecorderProps {
  onRecordingComplete: (file: File, videoUrl: string) => void;
  onCancel: () => void;
  exerciseName: string;
}

export const VideoRecorder: React.FC<VideoRecorderProps> = ({
  onRecordingComplete,
  onCancel,
  exerciseName,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [recordedFile, setRecordedFile] = useState<File | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Initialize Camera Stream
  useEffect(() => {
    async function startCamera() {
      try {
        setCameraError(null);
        const userStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        setStream(userStream);
        if (videoRef.current) {
          videoRef.current.srcObject = userStream;
        }
      } catch (err: any) {
        console.error('Camera access error:', err);
        setCameraError('Unable to access camera. Please check browser permissions.');
      }
    }

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Timer while recording
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startRecording = () => {
    if (!stream) return;
    recordedChunksRef.current = [];
    try {
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const file = new File([blob], `${exerciseName}_recording.webm`, { type: 'video/webm' });

        setRecordedVideoUrl(url);
        setRecordedFile(file);
      };

      mediaRecorder.start(200); // Collect data every 200ms
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
      setRecordingTime(0);
    } catch (err) {
      console.error('Recording start error:', err);
      setCameraError('Failed to start recording on this browser.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      // Stop stream tracks
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    }
  };

  const handleRetake = () => {
    if (recordedVideoUrl) {
      URL.revokeObjectURL(recordedVideoUrl);
    }
    setRecordedVideoUrl(null);
    setRecordedFile(null);
    setRecordingTime(0);

    // Restart camera
    navigator.mediaDevices
      .getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      .then((userStream) => {
        setStream(userStream);
        if (videoRef.current) {
          videoRef.current.srcObject = userStream;
        }
      })
      .catch((err) => {
        setCameraError('Could not restart camera.');
      });
  };

  const handleConfirmRecording = () => {
    if (recordedFile && recordedVideoUrl) {
      onRecordingComplete(recordedFile, recordedVideoUrl);
    }
  };

  return (
    <div className="bg-zinc-950 border border-zinc-900 p-6 text-white flex flex-col gap-5">
      <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-white" />
          <h3 className="text-sm font-black tracking-tighter uppercase">Live Set Camera ({exerciseName})</h3>
        </div>
        <button
          onClick={onCancel}
          className="text-xs text-zinc-500 hover:text-white uppercase font-mono font-bold tracking-widest"
        >
          Cancel
        </button>
      </div>

      {cameraError ? (
        <div className="bg-black border border-zinc-800 p-8 text-center text-zinc-400 flex flex-col items-center gap-3">
          <AlertCircle className="w-8 h-8 text-zinc-500" />
          <p className="text-xs font-mono">{cameraError}</p>
          <button
            onClick={onCancel}
            className="px-6 py-2.5 bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-zinc-200"
          >
            Back to Upload
          </button>
        </div>
      ) : (
        <div className="relative bg-black aspect-video overflow-hidden flex items-center justify-center border border-zinc-800">
          {/* Live Stream or Recorded Video */}
          {!recordedVideoUrl ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Overlay Posture Alignment Guide */}
              <div className="absolute inset-0 border border-zinc-800/60 pointer-events-none flex flex-col justify-between p-4">
                <div className="flex justify-between items-center">
                  <div className="px-3 py-1 bg-black/90 border border-zinc-800 text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                    ALIGN PROFILE SIDE-VIEW IN FRAME
                  </div>
                  {isRecording && (
                    <div className="flex items-center gap-2 bg-black border border-white px-3 py-1 text-xs font-mono font-black text-white animate-pulse">
                      <div className="w-2 h-2 bg-white rounded-full" />
                      <span>REC {formatTime(recordingTime)}</span>
                    </div>
                  )}
                </div>

                {/* Technical HUD Grid Overlay */}
                <div className="w-full h-full border-t border-b border-zinc-800/40 my-auto flex items-center justify-center">
                  <div className="w-1/2 h-full border-l border-r border-zinc-800/40" />
                </div>
              </div>
            </>
          ) : (
            <video
              src={recordedVideoUrl}
              controls
              className="w-full h-full object-contain"
            />
          )}
        </div>
      )}

      {/* Action Controls */}
      {!cameraError && (
        <div className="flex items-center justify-between pt-2">
          {!recordedVideoUrl ? (
            <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-4">
              <span className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-wider">
                {isRecording ? 'Record full set (10-60s)' : 'Position camera to capture complete movement plane'}
              </span>

              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="flex items-center gap-2 px-8 py-3 bg-white text-black hover:bg-zinc-200 font-black text-xs tracking-widest uppercase transition-colors"
                >
                  <Video className="w-4 h-4 fill-current" />
                  <span>Start Recording</span>
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="flex items-center gap-2 px-8 py-3 border border-white bg-white text-black font-black text-xs tracking-widest uppercase transition-colors animate-pulse"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>Stop Recording ({formatTime(recordingTime)})</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between w-full">
              <button
                onClick={handleRetake}
                className="flex items-center gap-2 px-6 py-3 border border-zinc-800 bg-black text-zinc-400 hover:text-white hover:border-zinc-600 text-xs font-black uppercase tracking-widest transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retake</span>
              </button>

              <button
                onClick={handleConfirmRecording}
                className="flex items-center gap-2 px-8 py-3 bg-white text-black hover:bg-zinc-200 font-black text-xs tracking-widest uppercase transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Analyze Clip</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

