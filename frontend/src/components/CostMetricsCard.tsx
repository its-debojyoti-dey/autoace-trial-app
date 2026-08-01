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
    <div className="bg-white border rounded-xl p-6 shadow-sm mb-6">
      <div className="flex items-center justify-between mb-4 pb-3 border-b">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base font-bold text-gray-900">Cost & Performance Analytics</h3>
        </div>
        <span
          className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
            isWithinCeiling ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {isWithinCeiling ? 'Within Ceiling Limit' : 'Exceeds Ceiling Warning'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
          <div className="text-xs font-medium text-gray-500 mb-1">Selected Engine Mode</div>
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            {isDirect ? <Zap className="w-4 h-4 text-amber-500" /> : <Cpu className="w-4 h-4 text-indigo-500" />}
            <span>{modeName}</span>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
          <div className="text-xs font-medium text-gray-500 mb-1">Total Batch Execution Cost</div>
          <div className="text-xl font-bold text-emerald-600 font-mono">
            ${(totalCost ?? 0).toFixed(4)}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">Target Ceiling Limit: ${costCeiling.toFixed(3)} / min</div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
          <div className="text-xs font-medium text-gray-500 mb-1">Avg Cost / Audio File</div>
          <div className="text-xl font-bold text-gray-800 font-mono">
            ${avgCostPerFile.toFixed(5)}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">Based on {totalFiles} processed clip{totalFiles === 1 ? '' : 's'}</div>
        </div>
      </div>
    </div>
  );
};

export default CostMetricsCard;
