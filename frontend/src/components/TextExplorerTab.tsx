import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  Search, 
  Filter, 
  FileText, 
  Sparkles, 
  Languages, 
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Maximize2
} from 'lucide-react';
import { TextPreprocessingResult } from '../types';

interface TextExplorerTabProps {
  textSources: {
    title: TextPreprocessingResult;
    description: TextPreprocessingResult;
    transcript: TextPreprocessingResult;
    comments: TextPreprocessingResult;
  };
}

export const TextExplorerTab: React.FC<TextExplorerTabProps> = ({ textSources }) => {
  const [selectedSource, setSelectedSource] = useState<'title' | 'description' | 'transcript' | 'comments'>('transcript');
  const [viewMode, setViewMode] = useState<'stages' | 'morphology' | 'comparison'>('stages');
  const [stageFilter, setStageFilter] = useState<'original' | 'cleaned' | 'valid' | 'english' | 'regional' | 'stopwords' | 'stemmed' | 'lemmatized'>('valid');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const currentData = textSources[selectedSource] || textSources.title;
  const itemsPerPage = 40;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const getTokensForStage = () => {
    switch (stageFilter) {
      case 'valid': return currentData.valid_words;
      case 'english': return currentData.english_words;
      case 'regional': return currentData.regional_words;
      case 'stopwords': return currentData.stopword_filtered_english;
      case 'stemmed': return [...currentData.stemmed_english, ...currentData.stemmed_regional];
      case 'lemmatized': return [...currentData.lemmatized_english, ...currentData.lemmatized_regional];
      default: return currentData.tokens;
    }
  };

  const currentTokens = getTokensForStage();
  const filteredTokens = currentTokens.filter(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
  
  const totalPages = Math.ceil(filteredTokens.length / itemsPerPage) || 1;
  const paginatedTokens = filteredTokens.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Filtered Morphology Table
  const filteredMorphology = currentData.morphological_analysis.filter(item => 
    item.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.root.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.suffix.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.language.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filtered Comparison Table
  const filteredComparison = currentData.stem_lemma_table.filter(item =>
    item.original.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.stem.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.lemma.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Top Source Switcher & Stats */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-medium mr-1">Text Source:</span>
          {[
            { id: 'transcript', label: 'Transcript', count: textSources.transcript.valid_word_count },
            { id: 'title', label: 'Video Title', count: textSources.title.valid_word_count },
            { id: 'description', label: 'Description', count: textSources.description.valid_word_count },
            { id: 'comments', label: 'Comments', count: textSources.comments.valid_word_count }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setSelectedSource(tab.id as any);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
                selectedSource === tab.id
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                selectedSource === tab.id ? 'bg-rose-700/60 text-white' : 'bg-slate-900 text-slate-400'
              }`}>
                {tab.count}w
              </span>
            </button>
          ))}
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setViewMode('stages')}
            className={`px-3 py-1 rounded-lg font-medium transition-all ${
              viewMode === 'stages' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Pipeline Tokens
          </button>
          <button
            onClick={() => setViewMode('morphology')}
            className={`px-3 py-1 rounded-lg font-medium transition-all ${
              viewMode === 'morphology' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Morphology Table
          </button>
          <button
            onClick={() => setViewMode('comparison')}
            className={`px-3 py-1 rounded-lg font-medium transition-all ${
              viewMode === 'comparison' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Stem vs Lemma
          </button>
        </div>
      </div>

      {/* Main View Mode Content */}
      {viewMode === 'stages' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Raw & Cleaned Text Inspector */}
          <div className="lg:col-span-1 space-y-4">
            {/* Original Text */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-300">Original Unprocessed Text</span>
                <button
                  onClick={() => handleCopy(currentData.original_text, 'orig')}
                  className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
                >
                  {copiedKey === 'orig' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'orig' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="max-h-48 overflow-y-auto p-3 rounded-xl bg-slate-950/80 text-slate-300 text-xs font-mono leading-relaxed border border-slate-800/80 whitespace-pre-wrap">
                {currentData.original_text || "No text available for this source."}
              </div>
            </div>

            {/* Cleaned Text */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-xs font-semibold text-slate-300">Cleaned & Normalized Text</span>
                  <p className="text-[10px] text-slate-400">URLs, HTML tags, emails & emojis stripped</p>
                </div>
                <button
                  onClick={() => handleCopy(currentData.cleaned_text, 'clean')}
                  className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
                >
                  {copiedKey === 'clean' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'clean' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="max-h-48 overflow-y-auto p-3 rounded-xl bg-slate-950/80 text-slate-300 text-xs font-mono leading-relaxed border border-slate-800/80 whitespace-pre-wrap">
                {currentData.cleaned_text || "No cleaned text."}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Processed Token Stream */}
          <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
            <div>
              {/* Stage Filter Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 mb-4">
                {[
                  { id: 'valid', label: 'Valid Words', count: currentData.valid_word_count },
                  { id: 'english', label: 'English Words', count: currentData.english_word_count },
                  { id: 'regional', label: 'Regional Script', count: currentData.regional_word_count },
                  { id: 'stopwords', label: 'No Stopwords (En)', count: currentData.stopword_filtered_english.length },
                  { id: 'stemmed', label: 'Stemmed Words', count: currentData.stemmed_english.length + currentData.stemmed_regional.length },
                  { id: 'lemmatized', label: 'Lemmatized Words', count: currentData.lemmatized_english.length + currentData.lemmatized_regional.length }
                ].map(stage => (
                  <button
                    key={stage.id}
                    onClick={() => {
                      setStageFilter(stage.id as any);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                      stageFilter === stage.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <span>{stage.label}</span>
                    <span className="ml-1 text-[10px] opacity-75">({stage.count})</span>
                  </button>
                ))}
              </div>

              {/* Search and Action Bar */}
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search processed words..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                  />
                </div>
                <button
                  onClick={() => handleCopy(filteredTokens.join(' '), 'tokens')}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center space-x-1.5"
                >
                  {copiedKey === 'tokens' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'tokens' ? 'Copied All' : 'Copy Words'}</span>
                </button>
              </div>

              {/* Token Chips Grid */}
              <div className="min-h-[220px] max-h-[360px] overflow-y-auto p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap gap-2 content-start">
                {paginatedTokens.length > 0 ? (
                  paginatedTokens.map((token, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-800/90 text-slate-200 border border-slate-700/60 hover:border-rose-500/50 hover:bg-slate-700 transition-colors"
                    >
                      {token}
                    </span>
                  ))
                ) : (
                  <div className="w-full h-32 flex items-center justify-center text-slate-500 text-xs">
                    No tokens found for this stage or filter.
                  </div>
                )}
              </div>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-3 text-xs text-slate-400 border-t border-slate-800/80 mt-3">
                <span>
                  Showing {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredTokens.length)} of {filteredTokens.length} tokens
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-medium text-white">{currentPage} / {totalPages}</span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      {/* Morphology Table View */}
      {viewMode === 'morphology' && (
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Morphological Breakdown Analysis</span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {currentData.morphological_analysis.length} Unique Words
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Deconstructs words into base Lemma/Root, Stem, and detected morphological suffixes across English and Indian scripts.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search morphology..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">Original Word</th>
                  <th className="p-3">Root / Lemma</th>
                  <th className="p-3">Stemmed Form</th>
                  <th className="p-3">Detected Suffix</th>
                  <th className="p-3">Script / Language</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredMorphology.slice(0, 50).map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-semibold text-white font-mono">{item.word}</td>
                    <td className="p-3 text-indigo-300 font-mono">{item.root}</td>
                    <td className="p-3 text-rose-300 font-mono">{item.stem}</td>
                    <td className="p-3">
                      {item.suffix ? (
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono">
                          -{item.suffix}
                        </span>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">
                        {item.language}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stem vs Lemma Comparison Table */}
      {viewMode === 'comparison' && (
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Stemming vs. Lemmatization Comparison</span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {currentData.stem_lemma_table.length} Evaluated Pairs
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Compares rule-based Porter/Regional Stemming with POS-tagged WordNet & Dictionary Lemmatization.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search stem & lemma..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">Original Word</th>
                  <th className="p-3">Stem (Porter / Suffix)</th>
                  <th className="p-3">Lemma (WordNet / Dict)</th>
                  <th className="p-3">POS Tag</th>
                  <th className="p-3">Script</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredComparison.slice(0, 50).map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-semibold text-white font-mono">{item.original}</td>
                    <td className="p-3 text-rose-300 font-mono">{item.stem}</td>
                    <td className="p-3 text-emerald-300 font-mono font-medium">{item.lemma}</td>
                    <td className="p-3">
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 font-mono text-[11px]">
                        {item.pos || "N/A"}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">{item.language}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
