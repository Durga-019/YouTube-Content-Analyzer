import React, { useState } from 'react';
import { 
  BarChart2, 
  FileText, 
  Cpu, 
  BookOpen, 
  Tag, 
  Compass, 
  MessageSquare, 
  Layers,
  AlertTriangle,
  Info
} from 'lucide-react';
import { AnalysisResponse } from '../types';
import { VideoOverviewHeader } from './VideoOverviewHeader';
import { KPICards } from './KPICards';
import { TextExplorerTab } from './TextExplorerTab';
import { NgramTab } from './NgramTab';
import { SummaryTab } from './SummaryTab';
import { KeywordsTagsTab } from './KeywordsTagsTab';
import { EntitiesCategoryTab } from './EntitiesCategoryTab';
import { CommentsSentimentTab } from './CommentsSentimentTab';

interface DashboardViewProps {
  data: AnalysisResponse;
  onReset: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ data, onReset }) => {
  const [activeSubTab, setActiveSubTab] = useState<string>('overview');

  const navItems = [
    { id: 'overview', label: 'Overview', icon: BarChart2 },
    { id: 'explorer', label: 'Text Explorer', icon: FileText },
    { id: 'ngram', label: 'N-gram Model', icon: Cpu },
    { id: 'summary', label: 'Summary & Points', icon: BookOpen },
    { id: 'keywords', label: 'Keywords & Tags', icon: Tag },
    { id: 'entities', label: 'Entities & Category', icon: Compass },
    { id: 'sentiment', label: 'Audience & Spam', icon: MessageSquare },
  ];

  return (
    <div className="space-y-6">
      
      {/* Video Overview Header */}
      <VideoOverviewHeader 
        metadata={data.metadata} 
        analysisData={data} 
        onReset={onReset} 
      />

      {/* Warnings Banner if any */}
      {data.warnings && data.warnings.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1">
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>Analysis Notices:</span>
          </div>
          <ul className="text-xs text-amber-200/90 pl-6 list-disc space-y-0.5">
            {data.warnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Top High-Level KPIs */}
      <KPICards kpis={data.kpis} category={data.category} />

      {/* Sub-Navigation Tabs */}
      <div className="border-b border-slate-800 pb-1">
        <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeSubTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSubTab(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/25'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sub-Tab View Rendering */}
      <div>
        {activeSubTab === 'overview' && (
          <div className="space-y-6">
            <SummaryTab summary={data.summary} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <KeywordsTagsTab keywords={data.keywords} generatedTags={data.generated_tags} />
              <CommentsSentimentTab sentiment={data.sentiment} spam={data.spam} />
            </div>
          </div>
        )}

        {activeSubTab === 'explorer' && (
          <TextExplorerTab textSources={data.text_explorer} />
        )}

        {activeSubTab === 'ngram' && (
          <NgramTab ngramData={data.ngram_analysis} />
        )}

        {activeSubTab === 'summary' && (
          <SummaryTab summary={data.summary} />
        )}

        {activeSubTab === 'keywords' && (
          <KeywordsTagsTab keywords={data.keywords} generatedTags={data.generated_tags} />
        )}

        {activeSubTab === 'entities' && (
          <EntitiesCategoryTab entities={data.entities} category={data.category} />
        )}

        {activeSubTab === 'sentiment' && (
          <CommentsSentimentTab sentiment={data.sentiment} spam={data.spam} />
        )}
      </div>

    </div>
  );
};
