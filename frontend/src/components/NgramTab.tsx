import React, { useState } from 'react';
import { 
  Cpu, 
  Search, 
  BarChart2, 
  HelpCircle, 
  ArrowRight, 
  Sparkles,
  TrendingUp,
  Sliders
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { NgramAnalysisResult } from '../types';

interface NgramTabProps {
  ngramData: {
    title: NgramAnalysisResult;
    description: NgramAnalysisResult;
    transcript: NgramAnalysisResult;
    comments: NgramAnalysisResult;
  };
}

export const NgramTab: React.FC<NgramTabProps> = ({ ngramData }) => {
  const [selectedSource, setSelectedSource] = useState<'transcript' | 'title' | 'description' | 'comments'>('transcript');
  const [activeNgram, setActiveNgram] = useState<'bigram' | 'trigram'>('bigram');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'freq' | 'prob'>('freq');

  const current = ngramData[selectedSource] || ngramData.title;

  const currentList = activeNgram === 'bigram' ? current.top_bigrams : current.top_trigrams;
  
  const filtered = currentList.filter(item => 
    item.phrase.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.context.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.target.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'prob') {
      return b.conditional_probability - a.conditional_probability || b.frequency - a.frequency;
    }
    return b.frequency - a.frequency || b.conditional_probability - a.conditional_probability;
  });

  // Chart data for top 8 phrases
  const chartData = sorted.slice(0, 8).map(item => ({
    name: item.phrase.length > 20 ? item.phrase.slice(0, 18) + '...' : item.phrase,
    fullName: item.phrase,
    frequency: item.frequency,
    prob: item.conditional_probability
  }));

  return (
    <div className="space-y-6">
      
      {/* Source Selector & Highest Probability Highlights */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-medium mr-1">Data Source:</span>
          {[
            { id: 'transcript', label: 'Transcript', count: ngramData.transcript.total_tokens },
            { id: 'title', label: 'Video Title', count: ngramData.title.total_tokens },
            { id: 'description', label: 'Description', count: ngramData.description.total_tokens },
            { id: 'comments', label: 'Comments', count: ngramData.comments.total_tokens }
          ].map(src => (
            <button
              key={src.id}
              onClick={() => setSelectedSource(src.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
                selectedSource === src.id
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <span>{src.label}</span>
              <span className="text-[10px] opacity-75">({src.count} tokens)</span>
            </button>
          ))}
        </div>

        {/* Bigram / Trigram Toggle */}
        <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveNgram('bigram')}
            className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${
              activeNgram === 'bigram' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Bigrams (2-gram)
          </button>
          <button
            onClick={() => setActiveNgram('trigram')}
            className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${
              activeNgram === 'trigram' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Trigrams (3-gram)
          </button>
        </div>
      </div>

      {/* Probability Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Bigram Unique Count */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Unique Bigrams</span>
          <div className="text-2xl font-bold text-white mt-1">
            {current.unique_bigrams_count.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Distinct 2-word pairs</p>
        </div>

        {/* Trigram Unique Count */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Unique Trigrams</span>
          <div className="text-2xl font-bold text-white mt-1">
            {current.unique_trigrams_count.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Distinct 3-word triplets</p>
        </div>

        {/* Highest Probability Bigram */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-purple-500/30 bg-purple-950/20">
          <div className="flex items-center justify-between text-purple-300 text-xs font-medium">
            <span>Top Prob Bigram</span>
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="text-sm font-bold text-white mt-1 font-mono truncate" title={current.highest_prob_bigram?.phrase}>
            "{current.highest_prob_bigram?.phrase || 'N/A'}"
          </div>
          <p className="text-[11px] text-purple-400 mt-1">
            P = {current.highest_prob_bigram ? (current.highest_prob_bigram.conditional_probability * 100).toFixed(1) + '%' : 'N/A'} (Freq: {current.highest_prob_bigram?.frequency || 0})
          </p>
        </div>

        {/* Highest Probability Trigram */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-pink-500/30 bg-pink-950/20">
          <div className="flex items-center justify-between text-pink-300 text-xs font-medium">
            <span>Top Prob Trigram</span>
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="text-sm font-bold text-white mt-1 font-mono truncate" title={current.highest_prob_trigram?.phrase}>
            "{current.highest_prob_trigram?.phrase || 'N/A'}"
          </div>
          <p className="text-[11px] text-pink-400 mt-1">
            P = {current.highest_prob_trigram ? (current.highest_prob_trigram.conditional_probability * 100).toFixed(1) + '%' : 'N/A'} (Freq: {current.highest_prob_trigram?.frequency || 0})
          </p>
        </div>

      </div>

      {/* Main Analysis: Chart + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Top Frequency Chart */}
        <div className="lg:col-span-1 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <BarChart2 className="w-4 h-4 text-purple-400" />
              <span>Top {activeNgram === 'bigram' ? 'Bigram' : 'Trigram'} Frequencies</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Most recurring consecutive phrases in this source.
            </p>
          </div>

          <div className="h-64 mt-4">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis type="number" stroke="#64748b" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" tick={{ fontSize: 10 }} width={80} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(value: any, name: any, item: any) => [`Freq: ${value} (Prob: ${(item.payload.prob * 100).toFixed(1)}%)`, item.payload.fullName]}
                  />
                  <Bar dataKey="frequency" fill="#a855f7" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                No n-gram frequencies recorded.
              </div>
            )}
          </div>

          {/* MLE Math Explanation Box */}
          <div className="mt-4 p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300 flex items-center space-x-1">
              <HelpCircle className="w-3.5 h-3.5 text-purple-400" />
              <span>MLE Mathematical Formulation:</span>
            </div>
            {activeNgram === 'bigram' ? (
              <p className="font-mono text-purple-300">P(w₂ | w₁) = Count(w₁, w₂) / Count(w₁)</p>
            ) : (
              <p className="font-mono text-pink-300">P(w₃ | w₁, w₂) = Count(w₁, w₂, w₃) / Count(w₁, w₂)</p>
            )}
            <p className="text-[10px] text-slate-500">
              *Calculated using empirical Maximum Likelihood Estimates without smoothing.
            </p>
          </div>
        </div>

        {/* Right Column: Searchable Statistical Probability Table */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Conditional Probability Distribution
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Token sequences with context conditions and target predictions.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-48">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter n-grams..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="freq">Sort by Freq</option>
                <option value="prob">Sort by Prob</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">Sequence Phrase</th>
                  <th className="p-3">Context History</th>
                  <th className="p-3">Predicted Target</th>
                  <th className="p-3">Count</th>
                  <th className="p-3">P(Target | Context)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sorted.slice(0, 30).map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-semibold text-white font-mono">{item.phrase}</td>
                    <td className="p-3 text-slate-400 font-mono">{item.context}</td>
                    <td className="p-3 text-purple-300 font-mono font-medium">{item.target}</td>
                    <td className="p-3 font-semibold">{item.frequency}</td>
                    <td className="p-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className="bg-purple-500 h-full rounded-full" 
                            style={{ width: `${Math.min(100, item.conditional_probability * 100)}%` }} 
                          />
                        </div>
                        <span className="font-mono text-slate-200">
                          {(item.conditional_probability * 100).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};
