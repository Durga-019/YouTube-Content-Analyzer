import React, { useState } from 'react';
import { 
  FileText, 
  Copy, 
  Check, 
  Sparkles, 
  Percent, 
  BookOpen, 
  Layers,
  ListOrdered
} from 'lucide-react';
import { SummaryResult } from '../types';

interface SummaryTabProps {
  summary: SummaryResult;
}

export const SummaryTab: React.FC<SummaryTabProps> = ({ summary }) => {
  const [lengthMode, setLengthMode] = useState<'short' | 'medium' | 'detailed'>('medium');
  const [copied, setCopied] = useState(false);
  const [copiedPoints, setCopiedPoints] = useState(false);

  const getActiveSummaryText = () => {
    switch (lengthMode) {
      case 'short': return summary.short_summary;
      case 'detailed': return summary.detailed_summary;
      default: return summary.medium_summary;
    }
  };

  const handleCopySummary = () => {
    navigator.clipboard.writeText(getActiveSummaryText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyKeyPoints = () => {
    navigator.clipboard.writeText(summary.key_points.map((p, i) => `${i + 1}. ${p}`).join('\n'));
    setCopiedPoints(true);
    setTimeout(() => setCopiedPoints(false), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Source Text Length */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Source Document</span>
            <FileText className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-2xl font-bold text-white">
            {summary.source_length_words.toLocaleString()} <span className="text-xs font-normal text-slate-400">words</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Full extracted transcript / description</p>
        </div>

        {/* Extracted Summary Length */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Summary Length</span>
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {summary.summary_length_words.toLocaleString()} <span className="text-xs font-normal text-slate-400">words</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Extractive condensation</p>
        </div>

        {/* Compression Ratio */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Compression Ratio</span>
            <Percent className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">
            {summary.compression_ratio_pct}%
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Reduced to ~{Math.round(summary.compression_ratio_pct)}% of original length
          </p>
        </div>

      </div>

      {/* Main Extractive Summary Card */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-white">Extractive Text Summary</h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {summary.method}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Identifies the highest-salience sentences by evaluating word frequencies, title term overlap, and discourse positions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Length Switcher */}
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              {(['short', 'medium', 'detailed'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => setLengthMode(mode)}
                  className={`px-3 py-1 rounded-lg capitalize font-medium transition-all ${
                    lengthMode === mode
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <button
              onClick={handleCopySummary}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center space-x-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Summary'}</span>
            </button>
          </div>
        </div>

        {/* Summary Content Body */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 text-sm text-slate-200 leading-relaxed font-sans">
          {getActiveSummaryText() || "Summary could not be generated from available text."}
        </div>
      </div>

      {/* Key Takeaways & Bullet Points */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ListOrdered className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Core Key Takeaways</h3>
          </div>

          <button
            onClick={handleCopyKeyPoints}
            className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center space-x-1.5 transition-colors"
          >
            {copiedPoints ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedPoints ? 'Copied Points' : 'Copy Points'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {summary.key_points.map((point, idx) => (
            <div 
              key={idx} 
              className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start space-x-3 hover:border-slate-700 transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 border border-emerald-500/30">
                {idx + 1}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                {point}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
