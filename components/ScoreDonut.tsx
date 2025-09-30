
import React from 'react';

interface ScoreDonutProps {
  score: number;
  className?: string;
}

const ScoreDonut: React.FC<ScoreDonutProps> = ({ score, className = '' }) => {
  const size = 120;
  const strokeWidth = 10;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getScoreColor = (value: number) => {
    if (value >= 85) return 'text-emerald-500';
    if (value >= 70) return 'text-sky-500';
    if (value >= 50) return 'text-amber-500';
    return 'text-rose-500';
  };
  
  const getTrackColor = (value: number) => {
    if (value >= 85) return 'stroke-emerald-500';
    if (value >= 70) return 'stroke-sky-500';
    if (value >= 50) return 'stroke-amber-500';
    return 'stroke-rose-500';
  }

  const scoreColor = getScoreColor(score);
  const trackColor = getTrackColor(score);

  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg className="absolute" width={size} height={size}>
        <circle
          className="text-gray-200 dark:text-gray-700"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={center}
          cy={center}
        />
        <circle
          className={`transform -rotate-90 origin-center transition-all duration-1000 ease-out ${trackColor}`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          stroke="currentColor"
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx={center}
          cy={center}
        />
      </svg>
      <div className={`absolute flex flex-col items-center ${scoreColor}`}>
        <span className="text-4xl font-extrabold">{score}</span>
        <span className="text-sm font-medium -mt-1">%</span>
      </div>
    </div>
  );
};

export default ScoreDonut;
