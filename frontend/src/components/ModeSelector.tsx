import React from 'react';
import { Sparkles, Cpu } from 'lucide-react';

interface Props {
  selectedMode: string;
  onSelectMode: (mode: string) => void;
}

export const ModeSelector: React.FC<Props> = ({ selectedMode, onSelectMode }) => {
  const handleKeyDown = (e: React.KeyboardEvent, mode: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectMode(mode);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div 
        role="button"
        tabIndex={0}
        onClick={() => onSelectMode('direct_gemini_flash')}
        onKeyDown={(e) => handleKeyDown(e, 'direct_gemini_flash')}
        className={`p-5 rounded-xl border-2 cursor-pointer transition flex items-start gap-4 ${
          selectedMode === 'direct_gemini_flash' 
            ? 'border-indigo-600 bg-indigo-50/50' 
            : 'border-gray-200 bg-white hover:border-gray-300'
        }`}
      >
        <Sparkles className="w-6 h-6 text-indigo-600 mt-1" />
        <div>
          <h4 className="font-bold text-gray-900">Direct Multimodal Reasoning</h4>
          <p className="text-xs text-gray-600 mt-1">Google Gemini 2.5 Flash direct audio evaluation</p>
          <span className="inline-block mt-2 text-xs font-semibold px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
            Est. ~$0.0012 / min (60% under ceiling)
          </span>
        </div>
      </div>

      <div 
        role="button"
        tabIndex={0}
        onClick={() => onSelectMode('hybrid_gpt4o_mini')}
        onKeyDown={(e) => handleKeyDown(e, 'hybrid_gpt4o_mini')}
        className={`p-5 rounded-xl border-2 cursor-pointer transition flex items-start gap-4 ${
          selectedMode === 'hybrid_gpt4o_mini' 
            ? 'border-indigo-600 bg-indigo-50/50' 
            : 'border-gray-200 bg-white hover:border-gray-300'
        }`}
      >
        <Cpu className="w-6 h-6 text-emerald-600 mt-1" />
        <div>
          <h4 className="font-bold text-gray-900">Hybrid Pipeline Engine</h4>
          <p className="text-xs text-gray-600 mt-1">Local Librosa VAD Signal Processing + OpenAI GPT-4o-mini</p>
          <span className="inline-block mt-2 text-xs font-semibold px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
            Est. ~$0.0002 / min (93% under ceiling)
          </span>
        </div>
      </div>
    </div>
  );
};

