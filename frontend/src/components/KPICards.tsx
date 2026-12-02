import React from 'react';
import { 
  FileText, 
  Languages, 
  MessageSquare, 
  Cpu, 
  Compass, 
  Layers, 
  Hash, 
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { OverallKPIs, CategoryClassification } from '../types';

interface KPICardsProps {
  kpis: OverallKPIs;
  category: CategoryClassification;
}

export const KPICards: React.FC<KPICardsProps> = ({ kpis, category }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
      
      {/* Total Valid Words */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-medium">Valid Words</span>
          <FileText className="w-4 h-4 text-rose-400" />
        </div>
        <div>
          <div className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {kpis.total_valid_words.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Processed tokens</p>
        </div>
      </div>

      {/* English vs Regional Words */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-medium">Languages</span>
          <Languages className="w-4 h-4 text-indigo-400" />
        </div>
        <div>
          <div className="text-sm font-bold text-white flex items-center space-x-1.5">
            <span className="text-indigo-300">{kpis.english_words_count} En</span>
            <span className="text-slate-600">/</span>
            <span className="text-amber-300">{kpis.regional_words_count} Reg</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">{kpis.primary_language}</p>
        </div>
      </div>

      {/* Transcript Words */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-medium">Transcript</span>
          <Layers className="w-4 h-4 text-blue-400" />
        </div>
        <div>
          <div className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center space-x-1.5">
            <span>{kpis.transcript_words_count.toLocaleString()}</span>
            {kpis.transcript_available ? (
              <span className="w-2 h-2 rounded-full bg-emerald-400" title="Transcript available" />
            ) : (
              <span className="w-2 h-2 rounded-full bg-amber-400" title="Transcript unavailable" />
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {kpis.transcript_available ? 'Available' : 'Disabled / Missing'}
          </p>
        </div>
      </div>

      {/* Comments Analyzed */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-medium">Comments</span>
          <MessageSquare className="w-4 h-4 text-emerald-400" />
        </div>
        <div>
          <div className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {kpis.comments_analyzed_count}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {kpis.comments_available ? 'Fetched via API' : 'API key needed'}
          </p>
        </div>
      </div>

      {/* Unique Bigrams / Trigrams */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-medium">N-Grams</span>
          <Cpu className="w-4 h-4 text-purple-400" />
        </div>
        <div>
          <div className="text-sm font-bold text-white flex items-center space-x-1.5">
            <span className="text-purple-300">{kpis.unique_bigrams_count} 2-g</span>
            <span className="text-slate-600">/</span>
            <span className="text-pink-300">{kpis.unique_trigrams_count} 3-g</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Unique phrases</p>
        </div>
      </div>

      {/* Predicted Category */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-medium">Category</span>
          <Compass className="w-4 h-4 text-amber-400" />
        </div>
        <div>
          <div className="text-xs font-bold text-white truncate" title={category.predicted_category}>
            {category.predicted_category}
          </div>
          <p className="text-[11px] text-emerald-400 font-medium mt-1">
            {Math.round(category.confidence * 100)}% Confidence
          </p>
        </div>
      </div>

    </div>
  );
};
