import React, { useState, useEffect } from 'react';
import { 
  History, 
  Trash2, 
  Play, 
  RefreshCw, 
  Calendar, 
  Clock, 
  FileText, 
  ExternalLink,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { HistoryItem } from '../types';
import { getAnalysisHistory, deleteHistoryItem } from '../services/api';

interface HistoryTabProps {
  onSelectVideo: (url: string) => void;
}

export const HistoryTab: React.FC<HistoryTabProps> = ({ onSelectVideo }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAnalysisHistory();
      setHistory(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteHistoryItem(id);
      setHistory(prev => prev.filter(item => item.id !== id));
    } catch (err: any) {
      alert('Failed to delete history record: ' + err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-rose-400" />
            <h2 className="text-base font-bold text-white">Saved Analysis History</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Persisted in SQLite database. Reopen previously analyzed videos with one click.
          </p>
        </div>

        <button
          onClick={fetchHistory}
          disabled={loading}
          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh History</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 text-xs flex flex-col items-center justify-center space-y-3">
          <div className="w-6 h-6 border-2 border-rose-500/30 border-t-rose-500 rounded-full animate-spin" />
          <span>Loading analysis records...</span>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs text-center">
          {error}
        </div>
      ) : history.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-xs rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
          <History className="w-8 h-8 mx-auto text-slate-600 mb-2" />
          <p className="font-semibold text-slate-400">No saved analyses yet</p>
          <p className="text-slate-500">Analyze any YouTube video above and its history record will be saved here automatically.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {history.map(item => (
            <div
              key={item.id}
              onClick={() => onSelectVideo(item.video_url)}
              className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90 transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="flex gap-4">
                <div className="w-28 h-18 rounded-xl bg-slate-800 overflow-hidden shrink-0 border border-slate-700/60">
                  <img
                    src={item.thumbnail_url || `https://img.youtube.com/vi/${item.video_id}/hqdefault.jpg`}
                    alt={item.video_title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${item.video_id}/hqdefault.jpg`;
                    }}
                  />
                </div>

                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 truncate max-w-[120px]">
                      {item.channel_title || 'YouTube Channel'}
                    </span>
                    <button
                      onClick={(e) => handleDelete(item.id, e)}
                      className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                      title="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="text-xs font-bold text-white line-clamp-2 leading-tight">
                    {item.video_title}
                  </h3>

                  <div className="flex items-center space-x-3 text-[10px] text-slate-400 pt-1">
                    <span>{item.duration}</span>
                    <span>•</span>
                    <span>{item.word_count.toLocaleString()} words</span>
                    <span>•</span>
                    <span className="text-emerald-400">{item.category}</span>
                  </div>
                </div>
              </div>

              {item.summary_preview && (
                <p className="text-[11px] text-slate-400 line-clamp-2 mt-3 pt-2 border-t border-slate-800/80 font-sans italic">
                  "{item.summary_preview}"
                </p>
              )}

              <div className="flex items-center justify-between text-[10px] text-slate-500 mt-3 pt-2 border-t border-slate-800/60">
                <span>Analyzed: {new Date(item.created_at).toLocaleDateString()}</span>
                <span className="text-rose-400 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center space-x-1">
                  <span>Re-open Analytics</span>
                  <Play className="w-2.5 h-2.5 fill-rose-400" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
