import React from 'react';
import { Loader2, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

interface Props {
  status: 'queued' | 'processing' | 'completed' | 'failed' | string;
  totalFiles: number;
  processedFiles: number;
}

export const ProgressTracker: React.FC<Props> = ({ status, totalFiles, processedFiles }) => {
  const percentage = status === 'completed' 
    ? 100 
    : status === 'queued' 
    ? 0 
    : totalFiles > 0 
    ? Math.min(100, Math.round((processedFiles / totalFiles) * 100))
    : 0;

  const renderStatusBadge = () => {
    switch (status) {
      case 'queued':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800">
            <Clock className="w-4 h-4" /> Queued
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            <Loader2 className="w-4 h-4 animate-spin" /> Processing
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-4 h-4" /> Completed
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
            <AlertTriangle className="w-4 h-4" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="glass-panel border border-slate-800/80 rounded-2xl p-6 shadow-xl mb-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-base font-bold text-white">Batch Processing Status</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {processedFiles} of {totalFiles} files ({percentage}%)
          </p>

        </div>
        <div>{renderStatusBadge()}</div>
      </div>

      <div className="w-full bg-slate-950/80 rounded-full h-3 p-0.5 border border-slate-800/80 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            status === 'completed'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
              : status === 'failed'
              ? 'bg-gradient-to-r from-red-600 to-rose-500'
              : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-400 animate-pulse'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>

  );
};

export default ProgressTracker;
