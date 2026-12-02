import React, { useState } from 'react';
import { 
  Search, 
  Sparkles, 
  Languages, 
  FileText, 
  Cpu, 
  MessageSquare, 
  Sliders, 
  Play, 
  CheckCircle2, 
  ShieldAlert, 
  Tag, 
  Layers,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { AnalyzeOptions } from '../types';

interface LandingHeroProps {
  url: string;
  setUrl: (url: string) => void;
  onAnalyze: (customUrl?: string) => void;
  isLoading: boolean;
  options: AnalyzeOptions;
  setOptions: React.Dispatch<React.SetStateAction<AnalyzeOptions>>;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  url,
  setUrl,
  onAnalyze,
  isLoading,
  options,
  setOptions
}) => {
  const [showOptions, setShowOptions] = useState(false);

  const sampleVideos = [
    {
      title: "Google AI & Deep Learning Overview",
      url: "https://www.youtube.com/watch?v=aircAruvnKk",
      lang: "English (3Blue1Brown Deep Learning)"
    },
    {
      title: "Hindi Web Development & Coding",
      url: "https://www.youtube.com/watch?v=6mbwJ2xhgzM",
      lang: "Hindi / Hinglish (CodeWithHarry)"
    },
    {
      title: "Marathi Science & Tech Talk",
      url: "https://www.youtube.com/watch?v=kJQP7kiw5Fk",
      lang: "Multilingual Music / Video"
    }
  ];

  const handleSampleClick = (sampleUrl: string) => {
    setUrl(sampleUrl);
    onAnalyze(sampleUrl);
  };

  return (
    <div className="relative overflow-hidden py-12 lg:py-16">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-rose-600/15 via-indigo-600/10 to-transparent blur-[100px] pointer-events-none -z-10 rounded-full" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-700/70 text-slate-300 text-xs font-medium mb-6 shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-ping" />
          <span className="text-rose-400 font-semibold">AI-Powered Social Media Intelligence</span>
          <span className="text-slate-500">•</span>
          <span>Multilingual Indian NLP & Statistical Modeling</span>
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
          Turn YouTube Videos into <br className="hidden sm:inline" />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-rose-400 via-red-300 to-amber-200">
            Actionable NLP Insights
          </span>
        </h1>

        <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-slate-400 leading-relaxed">
          Comprehensive Natural Language Processing for video titles, descriptions, multi-language transcripts, and audience comments. Featuring morphological analysis, N-gram probability models, extractive summarization, and spam detection.
        </p>

        {/* URL Input Box */}
        <div className="mt-8 max-w-3xl mx-auto">
          <div className="p-2 rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-2xl backdrop-blur-xl focus-within:border-rose-500/60 focus-within:ring-2 focus-within:ring-rose-500/20 transition-all">
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="relative flex-1 w-full flex items-center">
                <div className="absolute left-3.5 text-slate-400">
                  <Search className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste YouTube Video URL (e.g. https://www.youtube.com/watch?v=...)"
                  className="w-full bg-transparent pl-11 pr-4 py-3 text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && url.trim() && !isLoading) {
                      onAnalyze();
                    }
                  }}
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setShowOptions(!showOptions)}
                  className="px-3.5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-slate-300 hover:text-white border border-slate-700 text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors"
                  title="Configure analysis parameters"
                >
                  <Sliders className="w-4 h-4 text-slate-400" />
                  <span className="hidden sm:inline">Options</span>
                </button>

                <button
                  type="button"
                  onClick={() => onAnalyze()}
                  disabled={isLoading || !url.trim()}
                  className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-lg shadow-rose-600/30 flex items-center justify-center space-x-2 transition-all cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Processing NLP...</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze Video</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Advanced Configuration Panel */}
            {showOptions && (
              <div className="mt-3 pt-3 border-t border-slate-800 px-3 py-2 text-left bg-slate-950/60 rounded-xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-400 font-medium mb-1">N-gram Token Mode</label>
                    <select
                      value={options.ngram_mode}
                      onChange={(e) => setOptions(prev => ({ ...prev, ngram_mode: e.target.value as any }))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-rose-500"
                    >
                      <option value="valid_words">All Valid Words</option>
                      <option value="preprocessed_english">Filtered English Words</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-medium mb-1">
                      Max Keywords: <span className="text-rose-400 font-bold">{options.max_keywords}</span>
                    </label>
                    <input
                      type="range"
                      min="5"
                      max="30"
                      value={options.max_keywords}
                      onChange={(e) => setOptions(prev => ({ ...prev, max_keywords: Number(e.target.value) }))}
                      className="w-full accent-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-medium mb-1">
                      Summary Ratio: <span className="text-rose-400 font-bold">{Math.round(options.summary_ratio * 100)}%</span>
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="0.4"
                      step="0.05"
                      value={options.summary_ratio}
                      onChange={(e) => setOptions(prev => ({ ...prev, summary_ratio: Number(e.target.value) }))}
                      className="w-full accent-rose-500"
                    />
                  </div>

                  <div className="flex items-center justify-between sm:justify-start sm:space-x-3 pt-2">
                    <label className="text-slate-400 font-medium">Fetch Public Comments</label>
                    <input
                      type="checkbox"
                      checked={options.fetch_comments}
                      onChange={(e) => setOptions(prev => ({ ...prev, fetch_comments: e.target.checked }))}
                      className="w-4 h-4 rounded accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Example Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Try Sample Videos:</span>
            {sampleVideos.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => handleSampleClick(sample.url)}
                className="px-3 py-1 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                <Play className="w-3 h-3 text-rose-400 fill-rose-400" />
                <span className="font-medium">{sample.title}</span>
                <span className="text-[10px] text-slate-500">({sample.lang})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Feature Grid */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
          {/* Feature 1 */}
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Languages className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Multilingual NLP Engine</h3>
            <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
              Handles English and 10 Indian regional scripts (Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Gujarati, Punjabi, Odia) with isolated stopword filtering and suffix morphological stripping.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Extractive Text Summarization</h3>
            <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
              Position-weighted TF-IDF sentence scoring engine extracts core takeaways, bullet points, and generates short, medium, and detailed summaries with compression metrics.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">N-gram Language Modeling</h3>
            <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
              Calculates empirical Bigram P(w₂|w₁) and Trigram P(w₃|w₁,w₂) Maximum Likelihood conditional probabilities, highest probability n-grams, and interactive frequency distributions.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Tag className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Keywords & Named Entities</h3>
            <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
              Statistical TF-IDF keyphrase extraction, NLTK entity extraction (PERSON, ORGANIZATION, LOCATION, PRODUCT, DATE), and automated one-click hashtag generation.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Audience Sentiment Analysis</h3>
            <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
              Analyzes public viewer feedback across English and regional languages into positive, neutral, and negative distributions with interactive visualization.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Spam Comment Detection</h3>
            <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
              Transparent heuristic filtering flags promotional links, excessive repetition, duplicate bot messages, and scam patterns with clear explanation reasons.
            </p>
          </div>
        </div>

        {/* Workflow Steps Preview */}
        <div className="mt-16 p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 text-left">
          <div className="flex items-center space-x-2 text-rose-400 font-semibold text-xs tracking-wider uppercase mb-4">
            <TrendingUp className="w-4 h-4" />
            <span>End-to-End Analysis Workflow</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 font-bold text-xs flex items-center justify-center shrink-0 border border-rose-500/30">1</div>
              <div>
                <h4 className="text-xs font-semibold text-white">URL Parsing & Ingestion</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Validates video ID and extracts yt-dlp metadata and multilingual subtitles.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 font-bold text-xs flex items-center justify-center shrink-0 border border-blue-500/30">2</div>
              <div>
                <h4 className="text-xs font-semibold text-white">Multilingual Preprocessing</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Removes URLs/emojis, separates English & regional scripts, filters stopwords.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 font-bold text-xs flex items-center justify-center shrink-0 border border-purple-500/30">3</div>
              <div>
                <h4 className="text-xs font-semibold text-white">Morphology & N-grams</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">PorterStemmer, POS WordNet, regional lemmas, Bigram & Trigram probabilities.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 border border-emerald-500/30">4</div>
              <div>
                <h4 className="text-xs font-semibold text-white">Actionable Analytics</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Summary generation, keywords, NER, video category, and sentiment dashboard.</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
