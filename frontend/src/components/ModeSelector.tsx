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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
      <div 
        role="button"
        tabIndex={0}
        onClick={() => onSelectMode('direct_gemini_flash')}
        onKeyDown={(e) => handleKeyDown(e, 'direct_gemini_flash')}
        className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 flex items-start gap-4 ${
          selectedMode === 'direct_gemini_flash' 
            ? 'bg-indigo-950/40 border-2 border-indigo-500 shadow-xl shadow-indigo-950/50' 
            : 'glass-card border border-slate-800/80 hover:border-slate-700'
        }`}
      >
        <div className="p-3 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h4 className="font-bold text-white text-base">Direct Multimodal Reasoning</h4>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">Google Gemini 2.5 Flash direct audio analysis</p>
          <span className="inline-block mt-3 text-xs font-semibold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            Est. ~$0.0012 / min (60% under ceiling)
          </span>
        </div>
      </div>

      <div 
        role="button"
        tabIndex={0}
        onClick={() => onSelectMode('hybrid_gpt4o_mini')}
        onKeyDown={(e) => handleKeyDown(e, 'hybrid_gpt4o_mini')}
        className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 flex items-start gap-4 ${
          selectedMode === 'hybrid_gpt4o_mini' 
            ? 'bg-emerald-950/40 border-2 border-emerald-500 shadow-xl shadow-emerald-950/50' 
            : 'glass-card border border-slate-800/80 hover:border-slate-700'
        }`}
      >
        <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          <Cpu className="w-6 h-6" />
        </div>
        <div>
          <h4 className="font-bold text-white text-base">Hybrid Pipeline Engine</h4>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">Local Librosa VAD Signal Processing + OpenAI GPT-4o-mini</p>
          <span className="inline-block mt-3 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Est. ~$0.0002 / min (93% under ceiling)
          </span>
        </div>

      </div>
    </div>

  );
};

