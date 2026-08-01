import React, { useState } from 'react';
import { Upload, FileArchive, AlertCircle } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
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
    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-white shadow-sm">
      <Upload className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-gray-800">Upload Evaluation Batch ZIP</h3>
      <p className="text-sm text-gray-500 mb-6">Archive must contain audio files (.wav, .ogg, .mp3) and labels.csv</p>
      
      <label className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-2.5 rounded-lg cursor-pointer transition inline-flex items-center gap-2">
        <FileArchive className="w-4 h-4" />
        {loading ? 'Uploading...' : 'Select ZIP File'}
        <input type="file" accept=".zip" onChange={handleFileUpload} className="hidden" />
      </label>

      {error && (
        <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}
    </div>
  );
};
