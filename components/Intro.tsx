import React from 'react';
import LogoIcon from './icons/LogoIcon';
import ArrowRightIcon from './icons/ArrowRightIcon';
import ParticleBackground from './ParticleBackground';

interface IntroProps {
  onStart: () => void;
}

const Intro: React.FC<IntroProps> = ({ onStart }) => {
  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 transition-colors duration-300 flex flex-col items-center justify-center p-4 overflow-hidden">
      <ParticleBackground />
      <div className="text-center z-10">
        <LogoIcon
          className="w-24 h-24 text-indigo-500 mx-auto opacity-0 animate-fade-in-up"
          style={{ animationDelay: '100ms' }}
        />
        <h1
          className="mt-8 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white opacity-0 animate-fade-in-up"
          style={{ animationDelay: '250ms' }}
        >
          AI Resume Screener
        </h1>
        <p
          className="mt-4 max-w-xl mx-auto text-lg text-slate-600 dark:text-slate-400 opacity-0 animate-fade-in-up"
          style={{ animationDelay: '400ms' }}
        >
          Effortlessly analyze resumes against job descriptions. Get a detailed match report, including a compatibility score, strengths, and weaknesses in seconds.
        </p>
        <div
          className="mt-10 opacity-0 animate-fade-in-up"
          style={{ animationDelay: '550ms' }}
        >
          <button
            onClick={onStart}
            className="inline-flex items-center justify-center gap-3 bg-indigo-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 transition-all duration-300 transform hover:scale-105"
          >
            Get Started
            <ArrowRightIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Intro;