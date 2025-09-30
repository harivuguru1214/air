import React from 'react';
import LogoIcon from './icons/LogoIcon';
import ArrowLeftIcon from './icons/ArrowLeftIcon';

interface AboutProps {
  onBack: () => void;
}

const FeatureCard: React.FC<{ title: string; description: string; delay: number }> = ({ title, description, delay }) => (
  <div
    className="bg-white dark:bg-slate-800 rounded-lg p-6 opacity-0 animate-fade-in-up"
    style={{ animationDelay: `${delay}ms` }}
  >
    <h3 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">{title}</h3>
    <p className="mt-2 text-slate-600 dark:text-slate-400">{description}</p>
  </div>
);

const TechItem: React.FC<{ name: string; delay: number }> = ({ name, delay }) => (
    <span
      className="inline-block bg-slate-200 dark:bg-slate-700 rounded-full px-3 py-1 text-sm font-semibold text-slate-700 dark:text-slate-200 opacity-0 animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
        {name}
    </span>
);


const About: React.FC<AboutProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-4xl mx-auto">
          <div
            className="text-center opacity-0 animate-fade-in-up"
            style={{ animationDelay: '100ms' }}
          >
            <LogoIcon className="w-16 h-16 text-indigo-500 mx-auto" />
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              About AI Resume Screener
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-slate-600 dark:text-slate-400">
              This application leverages the power of Google's Gemini generative AI to provide an intelligent and efficient resume screening solution.
            </p>
          </div>

          <div className="mt-12 space-y-8">
            <h2
              className="text-2xl font-bold text-center text-slate-800 dark:text-slate-200 opacity-0 animate-fade-in-up"
              style={{ animationDelay: '200ms' }}
            >
              Key Features
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FeatureCard
                title="Intelligent Analysis"
                description="The AI meticulously compares a candidate's resume against the job description, understanding context and skills beyond simple keyword matching."
                delay={300}
              />
              <FeatureCard
                title="Compatibility Score"
                description="Receive an instant, quantifiable match score from 0 to 100, giving you a quick snapshot of the candidate's alignment with the role."
                delay={400}
              />
              <FeatureCard
                title="Detailed Strengths & Weaknesses"
                description="Get a comprehensive breakdown of the candidate's strong points and areas where they may fall short, complete with justifications."
                delay={500}
              />
              <FeatureCard
                title="Concise Summary"
                description="A high-level summary provides an expert opinion on the candidate's overall fit, saving you valuable time."
                delay={600}
              />
            </div>
          </div>

          <div className="mt-12 text-center">
            <h2
              className="text-2xl font-bold text-slate-800 dark:text-slate-200 opacity-0 animate-fade-in-up"
              style={{ animationDelay: '700ms' }}
            >
              Technology Stack
            </h2>
            <div className="mt-4 flex justify-center flex-wrap gap-3">
              <TechItem name="React" delay={800} />
              <TechItem name="TypeScript" delay={850} />
              <TechItem name="Tailwind CSS" delay={900} />
              <TechItem name="Google Gemini API" delay={950} />
            </div>
          </div>

          <div
            className="mt-12 text-center opacity-0 animate-fade-in-up"
            style={{ animationDelay: '1050ms' }}
          >
            <button
              onClick={onBack}
              className="inline-flex items-center justify-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5" />
              Back to Screener
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;