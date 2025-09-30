import React, { useState, useMemo } from 'react';
import { HistoryEntry, Strength, Weakness } from '../types';
import ClockIcon from './icons/ClockIcon';
import TrashIcon from './icons/TrashIcon';
import ScoreDonut from './ScoreDonut';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import AlertTriangleIcon from './icons/AlertTriangleIcon';

interface HistoryPanelProps {
  history: HistoryEntry[];
  onClearHistory: () => void;
}

const formatTimestamp = (timestamp: number) => {
  return new Date(timestamp).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const DetailCard: React.FC<{
  title: string;
  items: (Strength | Weakness)[];
  icon: React.ReactNode;
  iconBgColor: string;
}> = ({ title, items, icon, iconBgColor }) => (
  <div className="bg-white dark:bg-slate-800 rounded-lg p-4">
    <h3 className="text-md font-semibold text-slate-800 dark:text-slate-200 mb-3 flex items-center">
      <span className={`w-7 h-7 rounded-full flex items-center justify-center mr-3 ${iconBgColor}`}>{icon}</span>
      {title}
    </h3>
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li key={index}>
          <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">{item.area}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.reason}</p>
        </li>
      ))}
    </ul>
  </div>
);

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onClearHistory }) => {
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const selectedEntry = useMemo(() => {
    return history.find(entry => entry.id === selectedEntryId) || null;
  }, [history, selectedEntryId]);
  
  const handleClear = () => {
    onClearHistory();
    setShowClearConfirm(false);
  }

  return (
    <div className="bg-white dark:bg-slate-800/80 rounded-lg shadow-md h-full flex flex-col">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <ClockIcon className="w-6 h-6 text-indigo-500" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Screening History</h2>
        </div>
        {history.length > 0 && !selectedEntry && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="text-slate-500 hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-500 p-1 rounded-full transition-colors"
            aria-label="Clear history"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto relative">
        {selectedEntry ? (
          <div className="p-4 space-y-4">
            <button
              onClick={() => setSelectedEntryId(null)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <ChevronLeftIcon className="w-4 h-4" />
              Back to History
            </button>
            <div className="text-center border-b border-slate-200 dark:border-slate-700 pb-4">
                <p className="font-bold text-slate-800 dark:text-slate-200 truncate" title={selectedEntry.fileName}>{selectedEntry.fileName}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 truncate" title={selectedEntry.jobTitle}>{selectedEntry.jobTitle}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{formatTimestamp(selectedEntry.timestamp)}</p>
            </div>
            <ScoreDonut score={selectedEntry.result.matchScore} className="mx-auto my-4" />
            <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/50 p-3 rounded-md">{selectedEntry.result.summary}</p>
            <div className="space-y-4">
                <DetailCard title="Strengths" items={selectedEntry.result.strengths} icon={<CheckCircleIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-500" />} iconBgColor="bg-emerald-100 dark:bg-emerald-900/50" />
                <DetailCard title="Weaknesses" items={selectedEntry.result.weaknesses} icon={<XCircleIcon className="w-5 h-5 text-rose-600 dark:text-rose-500" />} iconBgColor="bg-rose-100 dark:bg-rose-900/50" />
            </div>
          </div>
        ) : history.length > 0 ? (
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {history.map(entry => (
              <li key={entry.id}>
                <button
                  onClick={() => setSelectedEntryId(entry.id)}
                  className="w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <p className="font-semibold text-slate-700 dark:text-slate-300 truncate" title={entry.jobTitle}>
                      {entry.jobTitle}
                    </p>
                    <span className={`text-lg font-bold ${entry.result.matchScore >= 85 ? 'text-emerald-500' : entry.result.matchScore >= 70 ? 'text-sky-500' : entry.result.matchScore >= 50 ? 'text-amber-500' : 'text-rose-500'}`}>
                      {entry.result.matchScore}%
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 truncate" title={entry.fileName}>
                    {entry.fileName}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    {formatTimestamp(entry.timestamp)}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-8 text-center text-slate-500 dark:text-slate-400">
            <p>Your screening history will appear here.</p>
          </div>
        )}
      </div>
      
      {showClearConfirm && (
        <div className="absolute inset-0 bg-black/40 z-20 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-sm text-center">
                <AlertTriangleIcon className="w-12 h-12 text-amber-500 mx-auto" />
                <h3 className="text-lg font-bold mt-4 text-slate-800 dark:text-slate-200">Clear History?</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                    Are you sure you want to delete all screening history? This action cannot be undone.
                </p>
                <div className="mt-6 flex justify-center gap-4">
                    <button onClick={() => setShowClearConfirm(false)} className="px-4 py-2 rounded-md text-sm font-semibold bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600">
                        Cancel
                    </button>
                    <button onClick={handleClear} className="px-4 py-2 rounded-md text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700">
                        Confirm & Delete
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default HistoryPanel;
