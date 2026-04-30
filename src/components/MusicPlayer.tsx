import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Disc3, Volume2, Gamepad2 } from 'lucide-react';
import { useInterval } from '../hooks/useInterval';

const AI_TRACKS = [
  { id: 1, title: 'AI Overdrive [Generative]', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { id: 2, title: 'Neon Protocol [Synth-01]', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Cyber Matrix [Raw Output]', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' }
];

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const currentTrack = AI_TRACKS[currentTrackIndex];

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Auto-play prevented", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % AI_TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + AI_TRACKS.length) % AI_TRACKS.length);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(() => setIsPlaying(false)); // Handle autoplay blocked
    }
  }, [currentTrackIndex]);

  // Update progress bar
  useInterval(() => {
    if (audioRef.current && isPlaying) {
      const { currentTime, duration } = audioRef.current;
      if (duration > 0) {
        setProgress((currentTime / duration) * 100);
      }
    }
  }, 100);

  const formatTime = (timeInSecs: number) => {
    if (isNaN(timeInSecs)) return "0:00";
    const mins = Math.floor(timeInSecs / 60);
    const secs = Math.floor(timeInSecs % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const newTime = (clickX / width) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setProgress((newTime / audioRef.current.duration) * 100);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-900/80 border border-pink-500/30 backdrop-blur-xl rounded-xl p-4 shadow-[0_0_25px_theme('colors.pink.500/10')] relative overflow-hidden group">
      {/* Decorative gradient bleed */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-pink-500/20 blur-3xl rounded-full" />
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 bg-cyan-500/20 blur-3xl rounded-full" />
      
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onEnded={playNext}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <div className="relative z-10 flex flex-col md:flex-row items-center gap-4">
        {/* Cover Art Mock */}
        <div className="relative w-16 h-16 bg-slate-950 rounded-lg border border-slate-800 shadow-inner flex items-center justify-center overflow-hidden shrink-0">
          <Disc3 className={`w-8 h-8 text-pink-400 ${isPlaying ? 'animate-spin [animation-duration:3s]' : ''}`} />
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent pointer-events-none" />
        </div>

        {/* Track Info */}
        <div className="flex-grow w-full min-w-0 flex flex-col justify-center">
          <div className="flex items-center justify-between mb-1">
            <div className="w-full overflow-hidden text-ellipsis whitespace-nowrap">
              <span className="text-pink-400 font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-cyan-400 mr-2 text-sm uppercase tracking-wide">
                NOW PLAYING
              </span>
            </div>
            {/* Visualizer bars fake */}
            <div className="flex gap-1 h-3 items-end">
              <div className={`w-1 bg-cyan-400 rounded-sm ${isPlaying ? 'animate-[bounce_0.8s_ease-in-out_infinite]' : 'h-1'}`} />
              <div className={`w-1 bg-cyan-400 rounded-sm ${isPlaying ? 'animate-[bounce_1.2s_ease-in-out_infinite]' : 'h-1'}`} />
              <div className={`w-1 bg-cyan-400 rounded-sm ${isPlaying ? 'animate-[bounce_0.6s_ease-in-out_infinite_0.2s]' : 'h-1'}`} />
            </div>
          </div>
          
          {/* Marquee styled text */}
          <div className="w-full relative overflow-hidden h-6 mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)">
             <div className="absolute whitespace-nowrap text-slate-200 font-bold tracking-wider">
               {currentTrack.title}
             </div>
          </div>

          {/* Progress element */}
          <div className="mt-3 flex items-center gap-2">
            <span className="text-[10px] text-slate-500 tabular-nums">{formatTime(audioRef.current?.currentTime || 0)}</span>
            <div 
              className="flex-grow h-1.5 bg-slate-800 rounded-full overflow-hidden cursor-pointer relative"
              onClick={handleProgressClick}
            >
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-400 to-pink-500 transition-all duration-100 shadow-[0_0_10px_theme('colors.cyan.400')]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 tabular-nums">{formatTime(audioRef.current?.duration || 0)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={(e) => { e.currentTarget.blur(); playPrev(); }}
            className="p-2 text-slate-400 hover:text-cyan-400 transition-colors focus:outline-none"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>
          
          <button 
            onClick={(e) => { e.currentTarget.blur(); handlePlayPause(); }}
            className="w-12 h-12 flex items-center justify-center bg-slate-950 border border-slate-700 text-slate-200 rounded-full hover:border-pink-500 hover:text-pink-400 hover:shadow-[0_0_15px_theme('colors.pink.500/40')] transition-all focus:outline-none relative group/btn"
          >
            <div className="absolute inset-0 bg-pink-500/10 rounded-full scale-0 group-hover/btn:scale-100 transition-transform" />
            {isPlaying ? <Pause className="w-5 h-5 fill-current relative z-10" /> : <Play className="w-5 h-5 fill-current relative z-10 translate-x-0.5" />}
          </button>
          
          <button 
            onClick={(e) => { e.currentTarget.blur(); playNext(); }}
            className="p-2 text-slate-400 hover:text-cyan-400 transition-colors focus:outline-none"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
}
