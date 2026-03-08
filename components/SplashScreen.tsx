import React, { useState, useEffect } from 'react';
import { BrainCircuit } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Initializing System...');
  const [opacity, setOpacity] = useState(1);
  const [scale, setScale] = useState(0.95);

  useEffect(() => {
    // Smooth entrance scale
    setTimeout(() => setScale(1), 50);

    // Total duration approx 2.5s - 3s
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.random() * 3 + 1; // Slower increment for 3s duration
        if (next >= 100) {
          clearInterval(interval);
          return 100;
        }
        
        // Dynamic text updates
        if (next > 75) setLoadingText('Preparing Dashboard...');
        else if (next > 40) setLoadingText('Loading Modules...');
        else if (next > 10) setLoadingText('Initializing System...');
        
        return next;
      });
    }, 60);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      setTimeout(() => {
        setOpacity(0); // Fade out
        setTimeout(onComplete, 800); // Wait for fade out to finish
      }, 500); // Wait a bit at 100%
    }
  }, [progress, onComplete]);

  return (
    <div 
      className="fixed inset-0 bg-gradient-to-b from-black via-slate-950 to-slate-900 flex flex-col items-center justify-center z-[9999] transition-opacity duration-700 ease-out"
      style={{ opacity }}
    >
      <div 
        className="flex flex-col items-center max-w-md w-full px-8 transition-transform duration-1000 cubic-bezier(0.4, 0, 0.2, 1)"
        style={{ transform: `scale(${scale})` }}
      >
        {/* Logo Container */}
        <div className="mb-12 relative group">
          {/* Ambient Glow */}
          <div className="absolute inset-0 bg-yellow-600 blur-[80px] opacity-20 rounded-full animate-pulse"></div>
          
          <div className="relative p-1 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 shadow-2xl">
            <div className="bg-slate-950 rounded-full p-8 border border-slate-800/50 backdrop-blur-xl relative overflow-hidden group-hover:border-yellow-900/50 transition-colors duration-500">
               {/* Inner Gradient Shine */}
               <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none"></div>
               
               {/* Club Logo Concept: BrainCircuit (Head/Gears) in Gold */}
               <BrainCircuit 
                 className="w-32 h-32 text-yellow-500 drop-shadow-[0_0_25px_rgba(234,179,8,0.4)]" 
                 strokeWidth={1.5} 
               />
            </div>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-100 via-yellow-50 to-amber-200 mb-3 text-center tracking-tight drop-shadow-sm">
          Solution Developer's Club
        </h1>
        <p className="text-slate-500 text-sm mb-16 font-medium tracking-[0.2em] uppercase">
          Member Activity System
        </p>

        {/* Loading Bar Container */}
        <div className="w-full h-1.5 bg-slate-800/50 rounded-full overflow-hidden mb-4 relative ring-1 ring-white/5 backdrop-blur-sm">
          {/* Animated Fill */}
          <div 
            className="h-full bg-gradient-to-r from-yellow-500 to-amber-600 rounded-full transition-all duration-200 ease-out relative shadow-[0_0_15px_rgba(234,179,8,0.5)]"
            style={{ width: `${progress}%` }}
          >
            {/* Shimmer Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-full h-full -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
          </div>
        </div>

        {/* Status Text & Percentage */}
        <div className="flex justify-between w-full text-xs font-mono px-1">
          <span className="text-slate-400 animate-pulse tracking-wide">
            {loadingText}
          </span>
          <span className="text-yellow-500 font-bold">
            {Math.min(100, Math.floor(progress))}%
          </span>
        </div>
      </div>
      
      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};