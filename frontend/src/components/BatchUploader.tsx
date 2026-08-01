import React, { useState } from 'react';
import { Upload, FileArchive, AlertCircle } from 'lucide-react';
import { useAuth } from '@clerk/react';
import axios from 'axios';


interface Props {
  selectedMode: string;
  onBatchCreated: (batchId: string) => void;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const BatchUploader: React.FC<Props> = ({ selectedMode, onBatchCreated }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { getToken } = useAuth();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = (await getToken()) || 'pk_test_dummy_clerk_key';
      const response = await axios.post(`${API_BASE_URL}/api/evaluations/batch?mode=${selectedMode}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      onBatchCreated(response.data.batch_id);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to upload batch ZIP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-10 text-center relative border border-slate-800/80 hover:border-slate-700/80 transition-all duration-300">
      <div className="w-14 h-14 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-400">
        <Upload className="w-7 h-7" />
      </div>
      <h3 className="text-xl font-bold text-white tracking-tight">Upload Evaluation Batch ZIP</h3>
      <p className="text-xs text-slate-400 mt-1 mb-6 max-w-sm mx-auto">
        Archive must contain audio files (.wav, .ogg, .mp3) and optional labels.csv
      </p>
      
      <label className="glow-button bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold px-8 py-3 rounded-xl cursor-pointer transition-all duration-300 inline-flex items-center gap-2.5 shadow-lg shadow-indigo-600/30 text-sm">
        <FileArchive className="w-4 h-4" />
        {loading ? 'Uploading...' : 'Select ZIP File'}
        <input type="file" accept=".zip" onChange={handleFileUpload} className="hidden" />
      </label>


      {error && (
        <div className="mt-6 p-3.5 bg-red-950/40 border border-red-800/60 text-red-300 text-xs rounded-xl flex items-center justify-center gap-2 max-w-md mx-auto">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}
    </div>

  );
};
