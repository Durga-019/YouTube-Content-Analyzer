import React, { useState } from 'react';
import { 
  MessageSquare, 
  Smile, 
  Meh, 
  Frown, 
  ShieldAlert, 
  CheckCircle2, 
  Search, 
  Filter, 
  AlertTriangle, 
  KeyRound,
  ExternalLink,
  Sparkles,
  Info
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { SentimentOverview, SpamOverview } from '../types';

interface CommentsSentimentTabProps {
  sentiment: SentimentOverview;
  spam: SpamOverview;
}

export const CommentsSentimentTab: React.FC<CommentsSentimentTabProps> = ({
  sentiment,
  spam
}) => {
  const [sentimentFilter, setSentimentFilter] = useState<'ALL' | 'positive' | 'neutral' | 'negative' | 'SPAM'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const hasComments = sentiment.total_comments > 0;

  const pieData = [
    { name: 'Positive', value: sentiment.positive_count, color: '#10b981' },
    { name: 'Neutral', value: sentiment.neutral_count, color: '#94a3b8' },
    { name: 'Negative', value: sentiment.negative_count, color: '#ef4444' }
  ].filter(d => d.value > 0);

  const filteredComments = sentiment.comments.filter(c => {
    const matchesSearch = c.text.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.author.toLowerCase().includes(searchTerm.toLowerCase());
    if (sentimentFilter === 'SPAM') {
      return matchesSearch && c.is_spam;
    }
    if (sentimentFilter !== 'ALL') {
      return matchesSearch && c.sentiment === sentimentFilter;
    }
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Notice Banner if API not available or notice present */}
      {sentiment.notice && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start space-x-3 text-amber-300 text-xs shadow-sm">
          <KeyRound className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
          <div>
            <span className="font-semibold">YouTube Data API Notice:</span>
            <p className="mt-0.5 text-amber-200/90 leading-relaxed">
              {sentiment.notice}
            </p>
          </div>
        </div>
      )}

      {/* Top Cards: Sentiment KPIs + Spam KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Total Comments */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Comments Analyzed</span>
          <div className="text-2xl font-bold text-white mt-1">
            {sentiment.total_comments}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {sentiment.api_available && hasComments 
              ? 'Fetched via YouTube Data API v3' 
              : (sentiment.api_available ? 'No comments on video' : 'API Key configuration required')}
          </p>
        </div>

        {/* Positive Sentiment */}
        <div className={`p-4 rounded-2xl border ${hasComments ? 'border-emerald-500/30 bg-emerald-950/20' : 'border-slate-800 bg-slate-900/40 opacity-70'}`}>
          <div className="flex items-center justify-between text-emerald-400 text-xs font-medium">
            <span>Positive Feedback</span>
            <Smile className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            {hasComments ? `${sentiment.positive_percentage}%` : '—'}
          </div>
          <p className="text-[11px] text-emerald-500 mt-1">
            {hasComments ? `${sentiment.positive_count} comments` : 'No data available'}
          </p>
        </div>

        {/* Neutral Sentiment */}
        <div className={`p-4 rounded-2xl border ${hasComments ? 'border-slate-700 bg-slate-900/40' : 'border-slate-800 bg-slate-900/40 opacity-70'}`}>
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Neutral Feedback</span>
            <Meh className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-300 mt-1">
            {hasComments ? `${sentiment.neutral_percentage}%` : '—'}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {hasComments ? `${sentiment.neutral_count} comments` : 'No data available'}
          </p>
        </div>

        {/* Negative Sentiment */}
        <div className={`p-4 rounded-2xl border ${hasComments ? 'border-rose-500/30 bg-rose-950/20' : 'border-slate-800 bg-slate-900/40 opacity-70'}`}>
          <div className="flex items-center justify-between text-rose-400 text-xs font-medium">
            <span>Negative Feedback</span>
            <Frown className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-rose-400 mt-1">
            {hasComments ? `${sentiment.negative_percentage}%` : '—'}
          </div>
          <p className="text-[11px] text-rose-500 mt-1">
            {hasComments ? `${sentiment.negative_count} comments` : 'No data available'}
          </p>
        </div>

      </div>

      {/* Main Row: Sentiment Chart + Spam Detection Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Sentiment Distribution Pie Chart */}
        <div className="lg:col-span-1 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Smile className="w-4 h-4 text-emerald-400" />
              <span>Sentiment Distribution</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Viewer emotional polarity ratio.
            </p>
          </div>

          <div className="h-60 mt-2">
            {hasComments && pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(val: any) => [`${val} comments (${Math.round((val / sentiment.total_comments) * 100)}%)`]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs text-center p-4 space-y-2">
                <Info className="w-6 h-6 text-slate-600" />
                <span>Comments unavailable for sentiment chart.</span>
              </div>
            )}
          </div>

          <div className="mt-2 p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400">
            Average Polarity Index: <span className="font-bold text-white font-mono">{hasComments ? sentiment.average_score : 'N/A'}</span> (-1.0 to +1.0)
          </div>
        </div>

        {/* Right 2 Columns: Spam Detection Card */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                <h3 className="text-sm font-bold text-white">Heuristic Spam & Bot Detection</h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Evaluates promotional links, duplicate spam patterns, and character repetition.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                {spam.spam_count} Potential Spam ({hasComments ? `${spam.spam_percentage}%` : '0%'})
              </span>
            </div>
          </div>

          {/* Active Spam Rules Chips */}
          <div className="flex flex-wrap gap-1.5">
            {spam.rules_applied.map((rule, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded text-[10px] bg-slate-950 text-slate-400 border border-slate-800 font-medium"
              >
                ✓ {rule}
              </span>
            ))}
          </div>

          {/* Flagged Comments Preview */}
          {spam.flagged_comments.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {spam.flagged_comments.map((item, idx) => (
                <div 
                  key={idx} 
                  className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/25 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-rose-300 font-mono">{item.author}</span>
                    <span className="text-[10px] font-bold text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/30">
                      Flag: {item.spam_reason || 'Suspected Spam'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-mono line-clamp-2">
                    "{item.text}"
                  </p>
                </div>
              ))}
            </div>
          ) : hasComments ? (
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center text-xs text-emerald-400 font-medium">
              ✓ No suspicious spam or bot patterns detected in analyzed comments.
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center text-xs text-slate-500">
              No comments available for spam detection check.
            </div>
          )}
        </div>

      </div>

      {/* Filterable Comments List Section */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-white">Audience Comments & Sentiment Breakdown</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Inspect individual comments, sentiment classifications, and detected language scripts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {/* Filter Buttons */}
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'positive', label: 'Positive' },
                { id: 'neutral', label: 'Neutral' },
                { id: 'negative', label: 'Negative' },
                { id: 'SPAM', label: 'Flagged Spam' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setSentimentFilter(f.id as any)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                    sentimentFilter === f.id
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search comments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Comments Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800 max-h-[420px] overflow-y-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800 sticky top-0 z-10">
              <tr>
                <th className="p-3 w-40">Author</th>
                <th className="p-3">Comment Text</th>
                <th className="p-3 w-28">Sentiment</th>
                <th className="p-3 w-28">Language</th>
                <th className="p-3 w-20">Likes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredComments.length > 0 ? (
                filteredComments.map((c, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-semibold text-white truncate max-w-[150px]">{c.author}</td>
                    <td className="p-3">
                      <p className="text-slate-200 leading-relaxed font-sans">{c.text}</p>
                      {c.is_spam && (
                        <span className="inline-block mt-1 text-[10px] text-rose-400 font-medium">
                          ⚠ Flagged: {c.spam_reason}
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-semibold capitalize ${
                        c.sentiment === 'positive' 
                          ? 'bg-emerald-500/20 text-emerald-300' 
                          : c.sentiment === 'negative' 
                            ? 'bg-rose-500/20 text-rose-300' 
                            : 'bg-slate-800 text-slate-300'
                      }`}>
                        {c.sentiment}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">
                        {c.detected_language}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">{c.like_count}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500 text-xs">
                    {hasComments 
                      ? 'No comments found matching the current search filter.' 
                      : (sentiment.notice || 'No comments available for this video.')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

