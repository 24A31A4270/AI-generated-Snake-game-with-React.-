/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music, Trophy, RefreshCw, Volume2, Terminal, Activity, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 120;

const DUMMY_TRACKS = [
  {
    id: 1,
    title: "SIGNAL_LOST",
    artist: "VOID_ENGINE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/glitch1/200/200"
  },
  {
    id: 2,
    title: "DATA_CORRUPTION",
    artist: "NULL_POINTER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/glitch2/200/200"
  },
  {
    id: 3,
    title: "STATIC_DREAM",
    artist: "BUFFER_OVERFLOW",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/glitch3/200/200"
  }
];

export default function App() {
  // --- Game State ---
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // --- Music State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  // --- Game Logic ---
  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const onSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    setFood(newFood);
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    generateFood();
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        setIsPaused(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused, score, highScore, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': case 's': if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': case 'a': if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': case 'd': if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (!isPaused && !isGameOver) {
      gameLoopRef.current = setInterval(moveSnake, GAME_SPEED);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => { if (gameLoopRef.current) clearInterval(gameLoopRef.current); };
  }, [isPaused, isGameOver, moveSnake]);

  // --- Music Logic ---
  useEffect(() => {
    if (audioRef.current) {
      if (isPlayingMusic) {
        audioRef.current.play().catch(() => setIsPlayingMusic(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlayingMusic, currentTrackIndex]);

  const toggleMusic = () => setIsPlayingMusic(!isPlayingMusic);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);

  return (
    <div className="min-h-screen bg-black text-cyan-400 font-sans selection:bg-magenta-500/50 overflow-hidden flex flex-col items-center justify-center p-4 bg-static scanline scanline-move">
      
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-12 text-center z-10"
      >
        <h1 className="text-4xl md:text-6xl font-pixel text-magenta-500 glitch-text tracking-tighter" data-text="SYSTEM_ONLINE">
          SYSTEM_ONLINE
        </h1>
        <div className="flex items-center justify-center gap-4 mt-4 text-xs font-pixel opacity-70">
          <span className="flex items-center gap-1"><Terminal size={12} /> CORE_LOAD: 88%</span>
          <span className="flex items-center gap-1"><Activity size={12} /> PULSE: STABLE</span>
        </div>
      </motion.header>

      {/* Main Container */}
      <div className="relative z-10 flex flex-col lg:flex-row gap-12 items-center justify-center w-full max-w-6xl">
        
        {/* Game Window */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative p-2 border-4 border-cyan-400 bg-black shadow-[0_0_20px_#00ffff]"
        >
          <div className="bg-black relative overflow-hidden" style={{ width: 'min(80vw, 400px)', height: 'min(80vw, 400px)' }}>
            {/* Grid Rendering */}
            <div className="absolute inset-0 grid grid-cols-20 grid-rows-20 opacity-20 pointer-events-none">
              {Array.from({ length: 400 }).map((_, i) => (
                <div key={i} className="border-[0.5px] border-cyan-400/30" />
              ))}
            </div>

            {/* Snake */}
            {snake.map((segment, i) => (
              <div
                key={`${i}-${segment.x}-${segment.y}`}
                className={`absolute w-[5%] h-[5%] ${
                  i === 0 
                    ? 'bg-magenta-500 shadow-[0_0_10px_#ff00ff] z-20' 
                    : 'bg-cyan-400'
                }`}
                style={{ 
                  left: `${(segment.x / GRID_SIZE) * 100}%`, 
                  top: `${(segment.y / GRID_SIZE) * 100}%` 
                }}
              />
            ))}

            {/* Food */}
            <div
              className="absolute w-[5%] h-[5%] bg-white animate-pulse z-10"
              style={{ 
                left: `${(food.x / GRID_SIZE) * 100}%`, 
                top: `${(food.y / GRID_SIZE) * 100}%` 
              }}
            />

            {/* Overlays */}
            <AnimatePresence>
              {(isPaused || isGameOver) && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-30 p-6 text-center border-4 border-magenta-500"
                >
                  {isGameOver ? (
                    <>
                      <h2 className="text-2xl font-pixel text-magenta-500 mb-4 uppercase">FATAL_ERROR</h2>
                      <p className="text-cyan-400 font-pixel text-[10px] mb-8 uppercase tracking-widest">SEGMENTATION_FAULT: {score}</p>
                      <button 
                        onClick={resetGame}
                        className="px-6 py-3 border-2 border-cyan-400 text-cyan-400 font-pixel text-xs hover:bg-cyan-400 hover:text-black transition-all"
                      >
                        REBOOT_SYSTEM
                      </button>
                    </>
                  ) : (
                    <>
                      <h2 className="text-2xl font-pixel text-cyan-400 mb-8 uppercase">STANDBY_MODE</h2>
                      <button 
                        onClick={() => setIsPaused(false)}
                        className="px-8 py-4 border-2 border-magenta-500 text-magenta-500 font-pixel text-xs hover:bg-magenta-500 hover:text-black transition-all"
                      >
                        EXECUTE_CMD
                      </button>
                      <p className="mt-6 text-[8px] font-pixel opacity-50 uppercase">INPUT: SPACE_KEY</p>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Music Player Panel */}
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-full max-w-[350px] bg-black border-4 border-magenta-500 p-6 shadow-[0_0_20px_#ff00ff]"
        >
          <div className="flex items-center gap-3 mb-8 border-b-2 border-magenta-500 pb-4">
            <Cpu size={20} className="text-magenta-500" />
            <h3 className="text-xs font-pixel uppercase tracking-widest text-magenta-500">AUDIO_STREAM</h3>
          </div>

          {/* Album Art */}
          <div className="relative aspect-square border-2 border-cyan-400 overflow-hidden mb-8">
            <img 
              src={currentTrack.cover} 
              alt={currentTrack.title}
              className={`w-full h-full object-cover grayscale contrast-150 ${isPlayingMusic ? 'animate-pulse' : ''}`}
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-cyan-500/10 mix-blend-overlay" />
          </div>

          {/* Track Info */}
          <div className="mb-8 font-pixel">
            <h4 className="text-sm text-cyan-400 truncate mb-2">{currentTrack.title}</h4>
            <p className="text-[10px] text-magenta-500 opacity-70">{currentTrack.artist}</p>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between gap-4">
            <button onClick={prevTrack} className="p-2 text-cyan-400 hover:text-magenta-500 transition-colors">
              <SkipBack size={24} />
            </button>
            <button 
              onClick={toggleMusic}
              className="w-14 h-14 flex items-center justify-center border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-all"
            >
              {isPlayingMusic ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
            </button>
            <button onClick={nextTrack} className="p-2 text-cyan-400 hover:text-magenta-500 transition-colors">
              <SkipForward size={24} />
            </button>
          </div>

          <audio ref={audioRef} src={currentTrack.url} onEnded={nextTrack} />

          <div className="mt-8 pt-4 border-t-2 border-cyan-400/30 flex items-center justify-between text-[8px] font-pixel opacity-40">
            <div className="flex items-center gap-2">
              <Volume2 size={10} />
              <span>MONO_OUTPUT</span>
            </div>
            <span>V_2.0.4</span>
          </div>
        </motion.div>
      </div>

      {/* Score Display */}
      <div className="fixed top-8 right-8 flex flex-col items-end z-20 font-pixel">
        <div className="text-[8px] uppercase text-magenta-500 mb-1">DATA_HARVEST</div>
        <div className="text-4xl text-cyan-400 shadow-cyan-400 drop-shadow-[0_0_5px_#00ffff]">
          {score.toString().padStart(4, '0')}
        </div>
        <div className="text-[8px] uppercase text-cyan-400/50 mt-2">HIGH_SCORE: {highScore.toString().padStart(4, '0')}</div>
      </div>

      {/* Footer Info */}
      <div className="fixed bottom-4 left-4 text-[8px] font-pixel opacity-30 uppercase tracking-widest">
        UNAUTHORIZED_ACCESS_PROHIBITED // ENCRYPTION_ACTIVE
      </div>
    </div>
  );
}
