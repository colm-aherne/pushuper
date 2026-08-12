import React, { useRef, useState } from 'react';
import { Upload, Camera, Film, Play } from 'lucide-react';
import { ExerciseType, SampleVideoOption } from '../types';
import { SAMPLE_VIDEOS } from '../utils/sampleData';

interface VideoUploaderProps {
  exercise: ExerciseType;
  onSelectVideo: (file: File | null, videoUrl: string, isSample?: boolean, sampleOption?: SampleVideoOption) => void;
  onStartCamera: () => void;
  userNotes: string;
  setUserNotes: (notes: string) => void;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({
  exercise,
  onSelectVideo,
  onStartCamera,
  userNotes,
  setUserNotes,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const filteredSamples = SAMPLE_VIDEOS.filter((s) => s.exercise === exercise);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      onSelectVideo(file, url, false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const url = URL.createObjectURL(file);
      onSelectVideo(file, url, false);
    }
  };

  return (
    <div className="bg-zinc-950 border border-zinc-900 p-6 text-white flex flex-col gap-6">
      {/* Title & Exercise Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-900 pb-4 gap-3">
        <div>
          <h2 className="text-base font-black tracking-tighter uppercase text-white">
            {exercise === 'pushup' ? 'Pushup Form Analysis' : 'Pull-up Form Analysis'}
          </h2>
          <p className="text-xs text-zinc-500 font-medium mt-1">
            Upload set video or capture live clip to evaluate biomechanics & spinal alignment.
          </p>
        </div>

        <button
          onClick={onStartCamera}
          className="flex items-center gap-2 px-5 py-2.5 border border-zinc-700 bg-black text-white hover:border-white text-xs font-black uppercase tracking-widest transition-colors self-start sm:self-auto"
        >
          <Camera className="w-3.5 h-3.5 text-zinc-300" />
          <span>Record Live Clip</span>
        </button>
      </div>

      {/* Main Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border border-zinc-800 bg-black p-10 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
          isDragging
            ? 'border-white bg-zinc-900/80'
            : 'hover:border-zinc-600 hover:bg-zinc-950/80'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/mov,video/webm,video/m4v"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
          <Upload className="w-5 h-5" />
        </div>

        <div>
          <p className="text-xs font-black uppercase tracking-widest text-white">
            Drop exercise video here or <span className="underline decoration-zinc-600">Browse Files</span>
          </p>
          <p className="text-[10px] text-zinc-500 font-mono uppercase mt-1">
            Formats: MP4, MOV, WEBM (10-60 second recommended duration)
          </p>
        </div>
      </div>

      {/* Notes Input Field */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-500">
          Set Notes / Specific Biomechanical Concerns (Optional)
        </label>
        <input
          type="text"
          value={userNotes}
          onChange={(e) => setUserNotes(e.target.value)}
          placeholder={
            exercise === 'pushup'
              ? 'e.g., Target 10 reps, checking if hips sag on final reps'
              : 'e.g., Checking if chin fully clears bar without momentum'
          }
          className="w-full bg-black border border-zinc-800 px-3.5 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-white transition-colors"
        />
      </div>

      {/* Pre-loaded Sample Videos Section */}
      <div className="border-t border-zinc-900 pt-5">
        <div className="flex items-center gap-2 mb-4">
          <Film className="w-4 h-4 text-zinc-500" />
          <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400">
            Instant Test Sets
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredSamples.map((sample) => (
            <div
              key={sample.id}
              onClick={() => onSelectVideo(null, sample.videoUrl, true, sample)}
              className="group bg-black hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-600 p-3.5 cursor-pointer transition-colors flex items-start gap-3"
            >
              <div className="w-9 h-9 bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 text-white group-hover:bg-white group-hover:text-black transition-colors">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white truncate">
                    {sample.title}
                  </h4>
                  <span className="text-[10px] font-mono font-bold text-zinc-500 bg-zinc-900 px-1.5 py-0.5 border border-zinc-800">
                    {sample.duration}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 line-clamp-1 mt-1">
                  {sample.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

