import React, { useState, useEffect, useRef } from 'react';
import { useInterval } from '../hooks/useInterval';

const GRID_SIZE = 20;
const CANVAS_SIZE = 400;
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE;

type Point = { x: number; y: number };

const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [renderTick, setRenderTick] = useState(0);

  const snakeRef = useRef<Point[]>([...INITIAL_SNAKE]);
  const foodRef = useRef<Point>({ x: 5, y: 5 });
  const lastDirRef = useRef<Point>({ x: 0, y: -1 });
  const dirQueueRef = useRef<Point[]>([{ x: 0, y: -1 }]);

  const spawnFood = () => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Ensure food doesn't spawn on snake
      // eslint-disable-next-line no-loop-func
      if (!snakeRef.current.some((seg) => seg.x === newFood.x && seg.y === newFood.y)) {
        break;
      }
    }
    foodRef.current = newFood;
  };

  // Setup input handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent screen scrolling when playing and hitting arrow keys/space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' || e.key.toLowerCase() === 'p') {
        setIsPaused((p) => !p);
        return;
      }

      const activeQueue = dirQueueRef.current;
      const lastEnqueuedDir = activeQueue[activeQueue.length - 1];

      let newDir = null;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (lastEnqueuedDir.y === 0) newDir = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (lastEnqueuedDir.y === 0) newDir = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (lastEnqueuedDir.x === 0) newDir = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (lastEnqueuedDir.x === 0) newDir = { x: 1, y: 0 };
          break;
      }

      if (newDir) {
        // Prevent queueing too many inputs (max 3 commands ahead)
        if (dirQueueRef.current.length < 3) {
          // If queue purely contains the old value, overwrite it if length == 1? 
          // Actually simplest is just push and process sequentially.
          dirQueueRef.current.push(newDir);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const tick = () => {
    if (gameOver || isPaused) return;

    let nextDir = dirQueueRef.current.length > 1 ? dirQueueRef.current.shift()! : dirQueueRef.current[0] || lastDirRef.current;
    
    // Always keep 1 element in queue so we have a persistent direction memory
    if (dirQueueRef.current.length === 0) {
      dirQueueRef.current.push(nextDir);
    }
    
    lastDirRef.current = nextDir;

    const head = snakeRef.current[0];
    const newHead = { x: head.x + nextDir.x, y: head.y + nextDir.y };

    // Walls collision
    if (
      newHead.x < 0 ||
      newHead.x >= GRID_SIZE ||
      newHead.y < 0 ||
      newHead.y >= GRID_SIZE
    ) {
      setGameOver(true);
      return;
    }

    // Self collision
    if (snakeRef.current.some((seg) => seg.x === newHead.x && seg.y === newHead.y)) {
      setGameOver(true);
      return;
    }

    snakeRef.current.unshift(newHead);

    // Food collision
    if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
      onScoreChange(snakeRef.current.length - INITIAL_SNAKE.length);
      spawnFood();
    } else {
      snakeRef.current.pop();
    }

    setRenderTick((t) => t + 1);
  };

  useInterval(tick, gameOver ? null : 110);

  // Render on canvas whenever game state updates
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#020617'; // slate-950
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.shadowBlur = 15;

    // Draw snake
    snakeRef.current.forEach((seg, i) => {
      ctx.shadowColor = '#22d3ee'; // cyan-400 equivalent glow
      
      if (i === 0) {
        ctx.fillStyle = '#67e8f9'; // brighter head
      } else {
        ctx.fillStyle = '#22d3ee';
      }
      
      ctx.fillRect(
        seg.x * CELL_SIZE + 1,
        seg.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );
    });

    // Draw food
    ctx.shadowColor = '#f472b6'; // pink-400
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(
      foodRef.current.x * CELL_SIZE + 2,
      foodRef.current.y * CELL_SIZE + 2,
      CELL_SIZE - 4,
      CELL_SIZE - 4
    );

  }, [renderTick]);

  const resetGame = () => {
    snakeRef.current = [...INITIAL_SNAKE];
    foodRef.current = { x: 5, y: 5 };
    dirQueueRef.current = [{ x: 0, y: -1 }];
    lastDirRef.current = { x: 0, y: -1 };
    setGameOver(false);
    setIsPaused(false);
    onScoreChange(0);
    setRenderTick((t) => t + 1);
  };

  return (
    <div className="relative group p-2 bg-slate-900/50 rounded-xl border border-cyan-500/30 shadow-[0_0_20px_theme('colors.cyan.500/20')] backdrop-blur-md">
      <div className="absolute -inset-[1px] bg-gradient-to-r from-cyan-400/20 to-pink-500/20 rounded-xl opacity-50 blur-sm pointer-events-none" />
      
      <div className="relative overflow-hidden rounded-lg border-2 border-cyan-900 shadow-[0_0_15px_theme('colors.cyan.500/40')]">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className={`block bg-slate-950 ${gameOver || isPaused ? 'opacity-40 blur-sm' : 'opacity-100'} transition-all duration-500`}
        />
        
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 backdrop-blur-sm">
            <h2 className="text-4xl font-black text-pink-500 mb-6 drop-shadow-[0_0_12px_theme('colors.pink.500')] tracking-widest">CRASHED</h2>
            <button
              onClick={(e) => { e.currentTarget.blur(); resetGame(); }}
              className="px-8 py-3 bg-cyan-950/80 border border-cyan-400 text-cyan-400 rounded hover:bg-cyan-900 transition-colors shadow-[0_0_15px_theme('colors.cyan.500/50')] uppercase font-bold tracking-wider"
            >
              Reboot System
            </button>
          </div>
        )}

        {isPaused && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-cyan-950/20 z-10">
            <h2 className="text-2xl font-bold text-cyan-400 drop-shadow-[0_0_8px_theme('colors.cyan.400')] animate-pulse tracking-widest">SYSTEM PAUSED</h2>
            <p className="text-slate-400 mt-2 text-sm italic">Press [SPACE] or [P] to resume</p>
          </div>
        )}
      </div>

      <div className="absolute top-4 -right-4 translate-x-full text-xs text-slate-500 hidden xl:flex flex-col gap-2">
        <div><span className="inline-block w-8 font-bold">W / &uarr;</span>: UP</div>
        <div><span className="inline-block w-8 font-bold">S / &darr;</span>: DOWN</div>
        <div><span className="inline-block w-8 font-bold">A / &larr;</span>: LEFT</div>
        <div><span className="inline-block w-8 font-bold">D / &rarr;</span>: RIGHT</div>
        <div className="mt-2"><span className="inline-block w-8 font-bold">SPACE</span>: PAUSE</div>
      </div>
    </div>
  );
}
