import React, { useState } from 'react';
import { 
  Tag, 
  Hash, 
  Copy, 
  Check, 
  BarChart2, 
  Search, 
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { KeywordItem } from '../types';

interface KeywordsTagsTabProps {
  keywords: KeywordItem[];
  generatedTags: string[];
}

export const KeywordsTagsTab: React.FC<KeywordsTagsTabProps> = ({
  keywords,
  generatedTags
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedTags, setCopiedTags] = useState(false);
  const [copiedKeywords, setCopiedKeywords] = useState(false);

  const filteredKeywords = keywords.filter(k => 
    k.keyword.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCopyTags = () => {
    navigator.clipboard.writeText(generatedTags.join(' '));
    setCopiedTags(true);
    setTimeout(() => setCopiedTags(false), 2000);
  };

  const handleCopyKeywords = () => {
    navigator.clipboard.writeText(keywords.map(k => k.keyword).join(', '));
    setCopiedKeywords(true);
    setTimeout(() => setCopiedKeywords(false), 2000);
  };

  const chartData = keywords.slice(0, 10).map(item => ({
    name: item.keyword.length > 18 ? item.keyword.slice(0, 16) + '...' : item.keyword,
    fullName: item.keyword,
    frequency: item.frequency,
    score: item.score
  }));

  return (
    <div className="space-y-6">
      
      {/* Generated Tags Section */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <Hash className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold text-white">Automated Hashtags & Video Topics</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Derived dynamically from extracted high-salience terms, entities, and video metadata.
            </p>
          </div>

          <button
            onClick={handleCopyTags}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-semibold shadow-md shadow-rose-600/20 flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            {copiedTags ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5 text-white" />}
            <span>{copiedTags ? 'Copied All Tags!' : 'Copy All Hashtags'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {generatedTags.length > 0 ? (
            generatedTags.map((tag, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/25 hover:border-rose-400 hover:bg-rose-500/20 transition-all cursor-default"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-500">No tags generated.</span>
          )}
        </div>
      </div>

      {/* Main Keywords Section: Chart + Chips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Top Keywords Chart */}
        <div className="lg:col-span-1 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <BarChart2 className="w-4 h-4 text-amber-400" />
              <span>Top Keyword Relevance</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Ranked by statistical TF-IDF score with title weighting.
            </p>
          </div>

          <div className="h-72 mt-4">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis type="number" stroke="#64748b" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" tick={{ fontSize: 10 }} width={80} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(value: any, name: any, item: any) => [`Score: ${item.payload.score} (Freq: ${item.payload.frequency})`, item.payload.fullName]}
                  />
                  <Bar dataKey="score" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                No keywords available.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Keyword Chips & Score Table */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search extracted keywords..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            <button
              onClick={handleCopyKeywords}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              {copiedKeywords ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedKeywords ? 'Copied' : 'Copy All Terms'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[350px] overflow-y-auto p-1">
            {filteredKeywords.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between hover:border-amber-500/40 transition-colors"
              >
                <div>
                  <span className="font-semibold text-white text-xs font-mono">
                    {item.keyword}
                  </span>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Frequency: <span className="text-slate-200 font-medium">{item.frequency}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    {item.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
