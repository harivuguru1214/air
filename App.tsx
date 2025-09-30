import React, { useState, useCallback, useEffect, useRef } from 'react';
import { screenResume } from './services/geminiService';
import { ScreeningResult, HistoryEntry } from './types';
import { ScreeningResult as ScreeningResultComponent, LoadingSkeleton } from './components/ScreeningResult';
import DocumentTextIcon from './components/icons/DocumentTextIcon';
import SparklesIcon from './components/icons/SparklesIcon';
import XCircleIcon from './components/icons/XCircleIcon';
import ThemeToggle from './components/ThemeToggle';
import ArrowUpTrayIcon from './components/icons/ArrowUpTrayIcon';
import { jobDescriptions } from './data/jobDescriptions';
import Intro from './components/Intro';
import LogoIcon from './components/icons/LogoIcon';
import About from './components/About';
import InformationCircleIcon from './components/icons/InformationCircleIcon';
import HistoryPanel from './components/HistoryPanel';

type Theme = 'light' | 'dark';
type View = 'intro' | 'app' | 'about';

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const App: React.FC = () => {
  const [view, setView] = useState<View>('intro');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [screeningResult, setScreeningResult] = useState<ScreeningResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const savedTheme = window.localStorage.getItem('theme') as Theme;
      if (savedTheme) return savedTheme;
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    }
    return 'light';
  });
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('screeningHistory');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load history from localStorage", e);
      setHistory([]);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('screeningHistory', JSON.stringify(history));
    } catch (e) {
      console.error("Failed to save history to localStorage", e);
    }
  }, [history]);

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleThemeToggle = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };
  
  const handleRemoveFile = () => {
    setResumeFile(null);
    setScreeningResult(null);
    if (error && (error.includes('file') || error.includes('size'))) {
      setError(null);
    }
  };

  const processFile = useCallback((file: File | undefined) => {
    if (file) {
      const acceptedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
      const maxFileSize = 10 * 1024 * 1024; // 10MB

      if (!acceptedTypes.includes(file.type)) {
        setError(`Invalid file type. Please upload a PDF, DOC, DOCX, or TXT file.`);
        return;
      }

      if (file.size > maxFileSize) {
        setError(`File is too large (${(file.size / 1024 / 1024).toFixed(2)}MB). Maximum size is 10MB.`);
        return;
      }
      
      setResumeFile(file);
      setScreeningResult(null);
      setError(null);
    }
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    processFile(file);
    event.target.value = '';
  };
  
  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files?.[0];
    processFile(file);
  }, [processFile]);


  const handleScreenResume = useCallback(async () => {
    if (!jobDescription.trim()) {
      setError('Job description cannot be empty.');
      return;
    }
    if (!resumeFile) {
      setError('Please upload a resume file.');
      return;
    }
    
    setError(null);
    setIsLoading(true);
    setScreeningResult(null);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth' });

    try {
      const result = await screenResume(jobDescription, resumeFile);
      setScreeningResult(result);

      const newEntry: HistoryEntry = {
        id: `${Date.now()}-${resumeFile.name}`,
        fileName: resumeFile.name,
        jobTitle: jobDescriptions.find(j => j.description === jobDescription)?.title || jobDescription.split('\n')[0].substring(0, 50) || "Custom Job",
        timestamp: Date.now(),
        result,
      };
      setHistory(prev => [newEntry, ...prev.slice(0, 49)]); // Keep history to 50 items

    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [jobDescription, resumeFile]);

  const handleJobSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedTitle = event.target.value;
    const selectedJob = jobDescriptions.find(job => job.title === selectedTitle);
    if (selectedJob) {
      setJobDescription(selectedJob.description);
      setScreeningResult(null);
      setError(null);
    } else {
      setJobDescription('');
    }
  };

  if (view === 'intro') {
    return <Intro onStart={() => setView('app')} />;
  }
  
  if (view === 'about') {
    return <About onBack={() => setView('app')} />;
  }
  
  const dropzoneClasses = isDragOver
    ? 'border-indigo-600 bg-indigo-50 dark:bg-slate-800/50 ring-2 ring-indigo-500'
    : resumeFile
    ? 'border-emerald-500/50 bg-emerald-50 dark:bg-emerald-900/20 ring-0 ring-transparent'
    : 'border-slate-400/50 dark:border-slate-600 bg-white dark:bg-slate-800 ring-0 ring-transparent';
    
  const dropzonePadding = resumeFile ? 'p-6' : 'px-6 py-10';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <header className="bg-white dark:bg-slate-800/50 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogoIcon className="w-8 h-8 text-indigo-500" />
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">AI Resume Screener</h1>
          </div>
          <ThemeToggle theme={theme} onToggle={handleThemeToggle} />
        </div>
      </header>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-screen-2xl mx-auto grid grid-cols-1 xl:grid-cols-[384px_minmax(0,_1fr)_minmax(0,_1fr)] gap-8">
          
          <div className="hidden xl:block">
            <HistoryPanel history={history} onClearHistory={handleClearHistory} />
          </div>

          <div className="space-y-8">
            <div>
              <label htmlFor="job-description" className="block text-lg font-semibold mb-2 text-slate-700 dark:text-slate-300">
                1. Paste Job Description
              </label>
              <div className="mb-4">
                <select
                  id="job-select"
                  onChange={handleJobSelectChange}
                  className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow duration-200"
                >
                  <option value="">Select a predefined job description...</option>
                  {jobDescriptions.map((job) => (
                    <option key={job.title} value={job.title}>
                      {job.title}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                id="job-description"
                rows={12}
                className="w-full p-4 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow duration-200"
                placeholder="Paste the full job description here..."
                value={jobDescription}
                onChange={(e) => {
                  setJobDescription(e.target.value)
                  setScreeningResult(null)
                  setError(null)
                }}
              />
            </div>

            <div>
              <label className="block text-lg font-semibold mb-2 text-slate-700 dark:text-slate-300">
                2. Upload Resume
              </label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`mt-2 flex justify-center items-center rounded-lg border border-dashed transition-all duration-300 ring-offset-2 dark:ring-offset-slate-900 ${dropzoneClasses} ${dropzonePadding}`}
              >
                {resumeFile ? (
                   <div className="w-full flex items-center justify-between">
                    <div className="flex items-center overflow-hidden">
                      <DocumentTextIcon className="h-10 w-10 text-emerald-500 flex-shrink-0" aria-hidden="true" />
                      <div className="ml-4 overflow-hidden">
                        <p className="font-semibold text-slate-700 dark:text-slate-200 truncate" title={resumeFile.name}>
                          {resumeFile.name}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {formatFileSize(resumeFile.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="ml-4 flex-shrink-0 text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                      aria-label="Remove file"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    {isDragOver ? (
                        <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-indigo-500 animate-bounce" aria-hidden="true" />
                    ) : (
                        <DocumentTextIcon className="mx-auto h-12 w-12 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                    )}
                    
                    {isDragOver ? (
                      <p className="mt-4 font-semibold text-indigo-600 dark:text-indigo-400">
                        Drop file to upload
                      </p>
                    ) : (
                      <div className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                        <label
                          htmlFor="resume-file"
                          className="relative cursor-pointer rounded-md font-semibold text-indigo-600 dark:text-indigo-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 dark:focus-within:ring-offset-slate-900 hover:text-indigo-500"
                        >
                          <span>Choose a file</span>
                          <input id="resume-file" name="resume-file" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf,.doc,.docx,.txt" />
                        </label>
                        <span className="pl-1">or drag and drop</span>
                      </div>
                    )}
                    <div className="mt-4 text-xs text-slate-500 dark:text-slate-500">
                      <div className="flex items-center justify-center gap-2">
                          <span className="font-mono bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded">PDF</span>
                          <span className="font-mono bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded">DOC</span>
                          <span className="font-mono bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded">DOCX</span>
                          <span className="font-mono bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded">TXT</span>
                      </div>
                      <p className="mt-2">Maximum size: 10MB</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <button
                onClick={handleScreenResume}
                disabled={isLoading || !jobDescription.trim() || !resumeFile}
                className="w-full flex items-center justify-center gap-3 bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-6 h-6" />
                    Screen with AI
                  </>
                )}
              </button>
            </div>
          </div>
          
          <div className="space-y-6" ref={resultsRef}>
            <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-300">
              3. Screening Report
            </h2>
            <div className="bg-white dark:bg-slate-800/80 p-6 rounded-lg min-h-[400px] shadow-md">
              {error && (
                <div className="text-center text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30 p-4 rounded-lg flex items-center gap-3">
                  <XCircleIcon className="w-6 h-6 flex-shrink-0"/>
                  <p>{error}</p>
                </div>
              )}

              {!isLoading && !screeningResult && !error && (
                <div className="text-center text-slate-500 dark:text-slate-400 h-full flex flex-col justify-center items-center">
                  <p className="text-lg">Your analysis will appear here.</p>
                  <p className="text-sm">Fill in the details and upload a resume to get started.</p>
                </div>
              )}

              {isLoading && <LoadingSkeleton />}
              {screeningResult && <ScreeningResultComponent result={screeningResult} />}
            </div>
          </div>

        </div>
      </main>
      <footer className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-8 border-t border-slate-200 dark:border-slate-800">
        <div className="text-center">
            <button 
                onClick={() => setView('about')}
                className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
                <InformationCircleIcon className="w-5 h-5" />
                About this App
            </button>
        </div>
      </footer>
    </div>
  );
};

export default App;
