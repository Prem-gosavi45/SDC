import React, { useState, useEffect } from 'react';
import { Timer } from 'lucide-react';

interface LiveTimerProps {
  startTime: string; // ISO String
}

export const LiveTimer: React.FC<LiveTimerProps> = ({ startTime }) => {
  const [elapsed, setElapsed] = useState<string>('00:00:00');

  useEffect(() => {
    const start = new Date(startTime).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const diff = now - start;

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      const fmt = (n: number) => n.toString().padStart(2, '0');
      setElapsed(`${fmt(hours)}:${fmt(minutes)}:${fmt(seconds)}`);
    };

    const intervalId = setInterval(updateTimer, 1000);
    updateTimer(); // Initial call

    return () => clearInterval(intervalId);
  }, [startTime]);

  return (
    <div className="flex items-center space-x-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-sm font-mono font-medium animate-pulse">
      <Timer className="w-4 h-4" />
      <span>{elapsed}</span>
    </div>
  );
};
