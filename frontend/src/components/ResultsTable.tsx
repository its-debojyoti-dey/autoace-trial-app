import React from 'react';
import { FileJson, FileSpreadsheet, CheckCircle, XCircle } from 'lucide-react';

export interface BatchResultItem {
  name: string;
  status: 'success' | 'failed' | string;
  error?: string | null;
  result?: {
    emotional_tone?: string;
    emotional_intensity?: string;
    background_noise_present?: boolean;
    background_noise_type?: string;
    background_noise_severity?: string;
    audio_quality?: string;
    speaker_overlap_present?: boolean;
    long_silence_present?: boolean;
    confidence?: number;
    [key: string]: any;
  } | null;
}

interface Props {
  results: BatchResultItem[];
  mode?: string;
}

export const ResultsTable: React.FC<Props> = ({ results }) => {

  const exportJSON = () => {
    const jsonStr = JSON.stringify(results, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.download = 'evaluation_results.json';
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    const headers = [
      'File Name',
      'Status',
      'Emotional Tone',
      'Emotional Intensity',
      'Audio Quality',
      'Background Noise',
      'Noise Severity',
      'Speaker Overlap',
      'Long Silence',
      'Confidence',
      'Error'
    ];

    const rows = results.map(item => {
      const res = item.result || {};
      return [
        `"${item.name}"`,
        `"${item.status}"`,
        `"${res.emotional_tone || ''}"`,
        `"${res.emotional_intensity || ''}"`,
        `"${res.audio_quality || ''}"`,
        `"${res.background_noise_present ? 'Yes' : 'No'}"`,
        `"${res.background_noise_severity || 'none'}"`,
        `"${res.speaker_overlap_present ? 'Yes' : 'No'}"`,
        `"${res.long_silence_present ? 'Yes' : 'No'}"`,
        `"${res.confidence !== undefined ? res.confidence.toFixed(2) : ''}"`,
        `"${item.error || ''}"`
      ].join(',');
    });

    const csvStr = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.download = 'evaluation_results.csv';
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="glass-panel border border-slate-800/80 rounded-2xl p-6 shadow-xl mt-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-slate-800/80">
        <div>
          <h3 className="text-lg font-bold text-white">Evaluation Results</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Detailed classification breakdown for {results.length} processed audio clip{results.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportJSON}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-200 bg-slate-900/80 hover:bg-slate-800 hover:text-white transition shadow-lg"
          >
            <FileJson className="w-4 h-4 text-indigo-400" /> Export JSON
          </button>
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-200 bg-slate-900/80 hover:bg-slate-800 hover:text-white transition shadow-lg"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-300 border-collapse">
          <thead>
            <tr className="bg-slate-950/50 text-slate-400 font-bold text-xs uppercase tracking-wider border-b border-slate-800/80">
              <th className="py-3.5 px-4">File Name</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Tone & Intensity</th>
              <th className="py-3.5 px-4">Audio Quality</th>
              <th className="py-3.5 px-4">Noise & Overlap</th>
              <th className="py-3.5 px-4 text-right">Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {results.map((item, idx) => {
              const res = item.result;
              return (
                <tr key={idx} className="hover:bg-slate-800/40 transition">
                  <td className="py-4 px-4 font-semibold text-white">{item.name}</td>
                  <td className="py-4 px-4">
                    {item.status === 'success' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                        <CheckCircle className="w-3.5 h-3.5" /> Pass
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-full">
                        <XCircle className="w-3.5 h-3.5" /> {item.error || 'Failed'}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    {res ? (
                      <div>
                        <span className="font-semibold text-white capitalize">{res.emotional_tone || 'N/A'}</span>
                        <span className="text-xs text-slate-400 ml-1.5 capitalize">({res.emotional_intensity || 'low'})</span>
                      </div>
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    {res?.audio_quality ? (
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${
                          res.audio_quality === 'clear'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : res.audio_quality === 'slightly_impaired'
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                            : 'bg-red-500/10 text-red-300 border-red-500/30'
                        }`}
                      >
                        {res.audio_quality.replace('_', ' ')}
                      </span>
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-400">
                    {res ? (
                      <div className="space-y-0.5">
                        <div>Noise: {res.background_noise_present ? `Yes (${res.background_noise_severity})` : 'No'}</div>
                        <div>Overlap: {res.speaker_overlap_present ? 'Yes' : 'No'} | Silence: {res.long_silence_present ? 'Yes' : 'No'}</div>
                      </div>
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right font-mono font-bold text-slate-200">
                    {res?.confidence !== undefined ? `${(res.confidence * 100).toFixed(0)}%` : '-'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>

  );
};

export default ResultsTable;
