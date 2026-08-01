import React from 'react';
import { DollarSign, ShieldCheck, Cpu, Zap } from 'lucide-react';

interface Props {
  mode: string;
  totalCost: number;
  totalFiles: number;
  costCeiling?: number;
}

export const CostMetricsCard: React.FC<Props> = ({
  mode,
  totalCost,
  totalFiles,
  costCeiling = 0.003,
}) => {
  const isDirect = mode === 'direct_gemini_flash';
  const modeName = isDirect
    ? 'Direct Multimodal Reasoning (Gemini Flash 2.0)'
    : 'Hybrid Pipeline Engine (GPT-4o-mini + Acoustic Analyzer)';

  const avgCostPerFile = totalFiles > 0 ? totalCost / totalFiles : 0;
  const isWithinCeiling = totalCost <= costCeiling;

  return (
    <div className="glass-panel border border-slate-800/80 rounded-2xl p-6 shadow-xl mb-6">
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
            <DollarSign className="w-4 h-4" />
          </div>
          <h3 className="text-base font-bold text-white">Cost & Performance Analytics</h3>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${
            isWithinCeiling 
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' 
              : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {isWithinCeiling ? 'Within Ceiling Limit' : 'Exceeds Ceiling Warning'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="text-xs font-medium text-slate-400 mb-1.5">Selected Engine Mode</div>
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            {isDirect ? <Zap className="w-4 h-4 text-amber-400" /> : <Cpu className="w-4 h-4 text-indigo-400" />}
            <span className="truncate">{modeName}</span>
          </div>
        </div>

        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="text-xs font-medium text-slate-400 mb-1.5">Total Execution Cost</div>
          <div className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
            ${(totalCost ?? 0).toFixed(4)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Ceiling Target: ${costCeiling.toFixed(3)} / min</div>
        </div>

        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="text-xs font-medium text-slate-400 mb-1.5">Avg Cost / Audio File</div>
          <div className="text-2xl font-black text-slate-200 font-mono tracking-tight">
            ${avgCostPerFile.toFixed(5)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Based on {totalFiles} processed clip{totalFiles === 1 ? '' : 's'}</div>
        </div>
      </div>
    </div>

  );
};

export default CostMetricsCard;
