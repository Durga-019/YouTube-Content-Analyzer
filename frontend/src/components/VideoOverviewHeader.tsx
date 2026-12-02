import React, { useState } from 'react';
import { 
  ExternalLink, 
  Clock, 
  Calendar, 
  Eye, 
  ThumbsUp, 
  MessageSquare, 
  Share2, 
  Download, 
  RefreshCw, 
  Check, 
  Sparkles,
  Layers,
  Globe
} from 'lucide-react';
import { VideoMetadata, AnalysisResponse } from '../types';

interface VideoOverviewHeaderProps {
  metadata: VideoMetadata;
  analysisData: AnalysisResponse;
  onReset: () => void;
}

export const VideoOverviewHeader: React.FC<VideoOverviewHeaderProps> = ({
  metadata,
  analysisData,
  onReset
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(metadata.video_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analysisData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `nlp_analysis_${metadata.video_id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl backdrop-blur-md">
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
        
        {/* Left: Thumbnail and Details */}
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center flex-1">
          <div className="relative group shrink-0 w-full sm:w-48 h-28 rounded-xl overflow-hidden bg-slate-800 border border-slate-700">
            <img 
              src={metadata.thumbnail_url || `https://img.youtube.com/vi/${metadata.video_id}/hqdefault.jpg`} 
              alt={metadata.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                // Fallback if image fails
                (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${metadata.video_id}/hqdefault.jpg`;
              }}
            />
            {metadata.duration_formatted !== "N/A" && (
              <span className="absolute bottom-1.5 right-1.5 bg-black/80 px-1.5 py-0.5 rounded text-[10px] font-semibold text-white tracking-wider">
                {metadata.duration_formatted}
              </span>
            )}
          </div>

          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                {metadata.channel}
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                ID: {metadata.video_id}
              </span>
              {metadata.detected_languages.map((lang, idx) => (
                <span key={idx} className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center space-x-1">
                  <Globe className="w-3 h-3" />
                  <span>{lang}</span>
                </span>
              ))}
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-white leading-snug line-clamp-2">
              {metadata.title}
            </h2>

            {/* Video Metrics */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              {metadata.duration_formatted !== "N/A" && (
                <div className="flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{metadata.duration_formatted}</span>
                </div>
              )}
              {metadata.publish_date !== "N/A" && (
                <div className="flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>Published: {metadata.publish_date}</span>
                </div>
              )}
              {metadata.view_count !== null && (
                <div className="flex items-center space-x-1">
                  <Eye className="w-3.5 h-3.5 text-slate-500" />
                  <span>{metadata.view_count.toLocaleString()} views</span>
                </div>
              )}
              {metadata.like_count !== null && (
                <div className="flex items-center space-x-1">
                  <ThumbsUp className="w-3.5 h-3.5 text-slate-500" />
                  <span>{metadata.like_count.toLocaleString()} likes</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-start lg:justify-end pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800">
          <a
            href={metadata.video_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-slate-200 text-xs font-medium border border-slate-700 flex items-center space-x-1.5 transition-colors"
          >
            <span>Watch on YouTube</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>

          <button
            onClick={handleCopyUrl}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-slate-200 text-xs font-medium border border-slate-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copied Link!' : 'Share URL'}</span>
          </button>

          <button
            onClick={handleDownloadJSON}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-slate-200 text-xs font-medium border border-slate-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
            title="Download complete NLP analysis payload as JSON"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={onReset}
            className="px-3.5 py-2 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-medium shadow-md shadow-rose-600/20 flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>New Video</span>
          </button>
        </div>

      </div>
    </div>
  );
};
