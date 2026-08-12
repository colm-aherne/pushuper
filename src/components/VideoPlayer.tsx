import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize, Clock } from 'lucide-react';
import { TimestampedMarker } from '../types';
import { formatTime } from '../utils/videoUtils';

interface VideoPlayerProps {
  src: string;
  markers?: TimestampedMarker[];
  activeMarkerId?: string | null;
  onSelectMarker?: (marker: TimestampedMarker) => void;
  seekToTime?: number | null;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  markers = [],
  activeMarkerId,
  onSelectMarker,
  seekToTime,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Handle external seek requests
  useEffect(() => {
    if (seekToTime !== null && seekToTime !== undefined && videoRef.current) {
      videoRef.current.currentTime = seekToTime;
      setCurrentTime(seekToTime);
      if (!isPlaying) {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  }, [seekToTime]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const changePlaybackRate = (rate: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  return (
    <div className="bg-black border border-zinc-800 overflow-hidden flex flex-col">
      {/* Main Video Stage with Technical Reticles */}
      <div className="relative bg-black aspect-video flex items-center justify-center group overflow-hidden border-b border-zinc-900">
        <video
          ref={videoRef}
          src={src}
          className="w-full h-full object-contain"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
          onClick={togglePlay}
          playsInline
        />

        {/* Technical Corner Crosshairs HUD */}
        <div className="absolute inset-4 pointer-events-none border-[0.5px] border-zinc-800/60 flex items-center justify-center">
          <svg className="absolute w-full h-full opacity-20" viewBox="0 0 100 100">
            <line x1="50" y1="10" x2="50" y2="90" stroke="white" strokeWidth="0.5" strokeDasharray="2 2" />
            <line x1="10" y1="50" x2="90" y2="50" stroke="white" strokeWidth="0.5" strokeDasharray="2 2" />
          </svg>
        </div>

        {/* Video HUD Info Banner */}
        <div className="absolute top-4 left-4 bg-black/90 border border-zinc-800 px-3 py-1.5 text-[10px] font-mono font-bold text-zinc-300 flex items-center gap-2">
          <Clock className="w-3 h-3 text-zinc-400" />
          <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
        </div>

        <div className="absolute top-4 right-4 bg-zinc-900 border border-zinc-800 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-400">
          HUD TRACKING
        </div>

        {/* Play/Pause Overlay Button */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 m-auto w-16 h-16 bg-white text-black flex items-center justify-center hover:bg-zinc-200 transition-transform"
            aria-label="Play video"
          >
            <Play className="w-7 h-7 fill-current ml-1" />
          </button>
        )}
      </div>

      {/* Control Bar & Interactive Marker Timeline */}
      <div className="p-4 bg-zinc-950 border-t border-zinc-900 flex flex-col gap-3">
        {/* Progress Bar with Marker Flags */}
        <div className="relative flex items-center group py-1">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 bg-zinc-900 appearance-none cursor-pointer accent-white z-10"
          />

          {/* Render Timeline Markers */}
          {duration > 0 &&
            markers.map((marker) => {
              const posPercent = (marker.timestampSec / duration) * 100;
              const isActive = marker.id === activeMarkerId;
              let badgeBg = 'bg-white text-black';
              if (marker.status === 'warning') badgeBg = 'bg-zinc-400 text-black';
              if (marker.status === 'error') badgeBg = 'bg-zinc-800 text-white border border-zinc-600';

              return (
                <button
                  key={marker.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectMarker) onSelectMarker(marker);
                  }}
                  style={{ left: `${Math.min(Math.max(posPercent, 2), 98)}%` }}
                  className={`absolute -top-1 transform -translate-x-1/2 z-20 w-3.5 h-3.5 flex items-center justify-center transition-all ${
                    isActive ? 'scale-125 ring-2 ring-white border-white' : 'border-zinc-900'
                  } ${badgeBg}`}
                  title={`${marker.timestampFormatted} - ${marker.title}`}
                />
              );
            })}
        </div>

        {/* Bottom Controls */}
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="p-2 hover:bg-zinc-900 text-white transition-colors"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <button
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.currentTime = 0;
                  setCurrentTime(0);
                }
              }}
              className="p-2 hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
              title="Restart"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={toggleMute}
              className="p-2 hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <span className="font-mono text-[11px] text-zinc-500 font-bold uppercase tracking-wider">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Playback speed selector */}
            <div className="flex items-center border border-zinc-800 font-mono text-[10px]">
              {[0.5, 1, 1.5].map((rate) => (
                <button
                  key={rate}
                  onClick={() => changePlaybackRate(rate)}
                  className={`px-2 py-1 uppercase font-bold transition-colors ${
                    playbackRate === rate ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            <button
              onClick={toggleFullscreen}
              className="p-2 hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
              title="Fullscreen"
            >
              <Maximize className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

