import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) {
      setHighScore(newScore);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col font-mono text-slate-200 overflow-hidden bg-[#020617]">
      {/* Dynamic Grid Background representing Retro/Neon feel */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-40 bg-[linear-gradient(rgba(34,211,238,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.15)_1px,transparent_1px)]"
        style={{ backgroundSize: '50px 50px', backgroundPosition: 'center center' }} 
      />
      {/* Radial vignette mask for the grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#020617_90%)] pointer-events-none z-0" />

      {/* Header */}
      <header className="relative z-10 w-full p-6 flex flex-col md:flex-row justify-between items-center bg-slate-950/60 backdrop-blur-md border-b border-cyan-900/40">
        <h1 className="text-2xl md:text-3xl font-black italic tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500 drop-shadow-[0_0_12px_rgba(236,72,153,0.4)] flex items-center gap-3 mb-4 md:mb-0">
          NEON_SYNTH_SNAKE
        </h1>
        <div className="flex gap-8 text-xl bg-slate-900/80 px-6 py-2 rounded-full border border-slate-800 shadow-inner">
          <div className="flex flex-col items-center">
             <span className="text-[10px] text-slate-500 tracking-widest uppercase">Score</span>
             <span className="text-cyan-400 drop-shadow-[0_0_8px_theme('colors.cyan.400')] font-bold">
               {score.toString().padStart(4, '0')}
             </span>
          </div>
          <div className="w-[1px] bg-slate-800" />
          <div className="flex flex-col items-center">
             <span className="text-[10px] text-slate-500 tracking-widest uppercase">Best</span>
             <span className="text-pink-400 drop-shadow-[0_0_8px_theme('colors.pink.400')] font-bold">
               {highScore.toString().padStart(4, '0')}
             </span>
          </div>
        </div>
      </header>

      {/* Play Area */}
      <main className="flex-grow flex flex-col items-center justify-center relative z-10 px-4 py-8">
        <SnakeGame onScoreChange={handleScoreChange} />
        <p className="mt-6 text-slate-500 text-sm tracking-wide text-center max-w-sm">
          Navigate with Arrow Keys or WASD. Consume the pink matrix nodes to grow and gain points. Avoid walls crossing your own tail.
        </p>
      </main>

      {/* Music Player Footer */}
      <footer className="relative z-20 w-full p-4 md:p-6 bg-slate-950/80 backdrop-blur-xl border-t border-pink-900/30 pt-6">
        <MusicPlayer />
      </footer>
      
      {/* Bottom glowing line */}
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-pink-500 to-transparent opacity-50 glow-line z-30" />
    </div>
  );
}
