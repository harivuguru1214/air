import React, { useState, useEffect, useRef } from 'react';
import { ScreeningResult as ScreeningResultType, Strength, Weakness } from '../types';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';
import ScoreDonut from './ScoreDonut';

interface ScreeningResultProps {
  result: ScreeningResultType | null;
}

// Custom hook to detect when an element enters the viewport
const useElementInView = (options: IntersectionObserverInit): [React.RefObject<HTMLDivElement>, boolean] => {
  const ref = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true);
        observer.unobserve(entry.target);
      }
    }, options);

    if (element) {
      observer.observe(element);
    }

    return () => {
      if (element) {
        observer.unobserve(element);
      }
    };
  }, [options]);

  return [ref, isInView];
};


const ResultCard: React.FC<{
  title: string;
  items: (Strength | Weakness)[];
  icon: React.ReactNode;
  iconBgColor: string;
}> = ({ title, items, icon, iconBgColor }) => (
  <div className="bg-white dark:bg-slate-800 rounded-lg p-6 h-full">
    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4 flex items-center">
      <span className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${iconBgColor}`}>
        {icon}
      </span>
      {title}
    </h3>
    <ul className="space-y-4">
      {items.map((item, index) => (
        <li key={index} className="pb-4 border-b border-slate-200 dark:border-slate-700 last:border-b-0">
          <p className="font-semibold text-slate-700 dark:text-slate-300">{item.area}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{item.reason}</p>
        </li>
      ))}
    </ul>
  </div>
);


const ScreeningResult: React.FC<ScreeningResultProps> = ({ result }) => {
  if (!result) return null;

  const [strengthsRef, strengthsInView] = useElementInView({ threshold: 0.2 });
  const [weaknessesRef, weaknessesInView] = useElementInView({ threshold: 0.2 });

  return (
    <div className="space-y-8">
      <div
        className="bg-white dark:bg-slate-800 rounded-lg p-6 flex flex-col md:flex-row items-center gap-6"
      >
        <div className="opacity-0 animate-fade-in-up" style={{ animationDelay: '500ms' }}>
          <ScoreDonut score={result.matchScore} />
        </div>
        <div className="flex-1 text-center md:text-left opacity-0 animate-fade-in-up" style={{ animationDelay: '700ms' }}>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Overall Match Score</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-2">{result.summary}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div
          ref={strengthsRef}
          className={`opacity-0 ${strengthsInView ? 'animate-fade-in-up' : ''}`}
          style={{ animationDelay: '100ms' }}
        >
          <ResultCard
            title="Strengths"
            items={result.strengths}
            icon={<CheckCircleIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-500" />}
            iconBgColor="bg-emerald-100 dark:bg-emerald-900/50"
          />
        </div>
        <div
          ref={weaknessesRef}
          className={`opacity-0 ${weaknessesInView ? 'animate-fade-in-up' : ''}`}
          style={{ animationDelay: '300ms' }}
        >
          <ResultCard
            title="Weaknesses"
            items={result.weaknesses}
            icon={<XCircleIcon className="w-5 h-5 text-rose-600 dark:text-rose-500" />}
            iconBgColor="bg-rose-100 dark:bg-rose-900/50"
          />
        </div>
      </div>
    </div>
  );
};

const loadingMessages = [
  "Analyzing key skills...",
  "Comparing experience with job requirements...",
  "Evaluating qualifications...",
  "Synthesizing summary and key points...",
  "Finalizing screening report...",
];

const LoadingSkeleton: React.FC = () => {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentMessageIndex(prevIndex => (prevIndex + 1) % loadingMessages.length);
    }, 2000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="flex flex-col justify-center items-center h-full min-h-[400px]">
      <div className="text-center p-6">
        <svg className="animate-spin mx-auto h-8 w-8 text-indigo-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-lg font-semibold text-slate-700 dark:text-slate-300">AI Analysis in Progress</p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 min-h-[20px]">
          {loadingMessages[currentMessageIndex]}
        </p>
      </div>
    </div>
  );
}

export { ScreeningResult, LoadingSkeleton };