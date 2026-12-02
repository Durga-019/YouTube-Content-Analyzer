import React, { useState, useEffect } from 'react';
import { 
  Navbar 
} from './components/Navbar';
import { 
  LandingHero 
} from './components/LandingHero';
import { 
  DashboardView 
} from './components/DashboardView';
import { 
  HistoryTab 
} from './components/HistoryTab';
import { 
  MethodologyTab 
} from './components/MethodologyTab';
import { 
  AnalysisResponse, 
  AnalyzeOptions 
} from './types';
import { 
  analyzeYouTubeVideo, 
  checkBackendHealth 
} from './services/api';
import { 
  AlertCircle, 
  CheckCircle, 
  X, 
  Sparkles,
  PlaySquare,
  Code2,
  Heart
} from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'history' | 'methodology'>('home');
  const [url, setUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>('Connecting...');
  const [analysisData, setAnalysisData] = useState<AnalysisResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);

  const [options, setOptions] = useState<AnalyzeOptions>({
    ngram_mode: 'valid_words',
    max_keywords: 15,
    summary_ratio: 0.25,
    fetch_comments: true,
    max_comments: 50
  });

  // Verify backend health on startup
  useEffect(() => {
    const ping = async () => {
      const res = await checkBackendHealth();
      setBackendOnline(res.status === 'healthy');
    };
    ping();
    const interval = setInterval(ping, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAnalyze = async (customUrl?: string) => {
    const targetUrl = customUrl || url;
    if (!targetUrl.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);
    setLoadingStep('Extracting YouTube video metadata & subtitles...');

    try {
      // Step simulator for UI feedback
      const stepTimer1 = setTimeout(() => {
        setLoadingStep('Executing multilingual NLP cleaning & tokenization...');
      }, 1200);

      const stepTimer2 = setTimeout(() => {
        setLoadingStep('Running PorterStemmer, WordNet Lemmatization & N-grams...');
      }, 2500);

      const data = await analyzeYouTubeVideo(targetUrl, options);
      
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      setAnalysisData(data);
      setActiveTab('dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while analyzing the video.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectFromHistory = (historyUrl: string) => {
    setUrl(historyUrl);
    handleAnalyze(historyUrl);
  };

  const handleReset = () => {
    setUrl('');
    setActiveTab('home');
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(t) => setActiveTab(t as any)}
        backendOnline={backendOnline}
        hasAnalysis={!!analysisData}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Error Notification Banner */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-start justify-between text-rose-300 text-xs shadow-lg animate-fadeIn">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
              <div>
                <span className="font-bold text-sm text-white">Analysis Notice</span>
                <p className="mt-0.5 text-rose-200/90 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="p-1 rounded-lg text-rose-400 hover:text-white hover:bg-rose-500/20"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Loading Progress State */}
        {isLoading && (
          <div className="my-12 p-8 rounded-3xl bg-slate-900/80 border border-slate-800 text-center max-w-lg mx-auto shadow-2xl space-y-4 backdrop-blur-xl">
            <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-rose-500 animate-spin" />
              <PlaySquare className="w-6 h-6 text-rose-500 absolute" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-white tracking-tight">
                Analyzing YouTube Video
              </h3>
              <p className="text-xs text-rose-400 font-medium animate-pulse">
                {loadingStep}
              </p>
            </div>

            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
              <div className="bg-gradient-to-r from-rose-500 via-purple-500 to-indigo-500 h-full w-3/4 animate-pulse rounded-full" />
            </div>
            
            <p className="text-[11px] text-slate-500">
              Processing multilingual transcripts, morphological matrices, and audience sentiment.
            </p>
          </div>
        )}

        {/* Dynamic Views */}
        {!isLoading && (
          <>
            {activeTab === 'home' && (
              <LandingHero
                url={url}
                setUrl={setUrl}
                onAnalyze={handleAnalyze}
                isLoading={isLoading}
                options={options}
                setOptions={setOptions}
              />
            )}

            {activeTab === 'dashboard' && analysisData && (
              <DashboardView
                data={analysisData}
                onReset={handleReset}
              />
            )}

            {activeTab === 'history' && (
              <HistoryTab
                onSelectVideo={handleSelectFromHistory}
              />
            )}

            {activeTab === 'methodology' && (
              <MethodologyTab />
            )}
          </>
        )}

      </main>

      {/* Modern Footer */}
      <footer className="border-t border-slate-800/80 bg-[#070a12] py-8 text-xs text-slate-500 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-lg bg-rose-600 flex items-center justify-center text-white font-bold text-xs">
              Y
            </div>
            <span className="font-semibold text-slate-300">YouTube Content Analyzer</span>
            <span>— AI Multilingual NLP Platform</span>
          </div>

          <div className="flex items-center space-x-6 text-slate-400">
            <button 
              onClick={() => setActiveTab('methodology')} 
              className="hover:text-white transition-colors"
            >
              Methodology
            </button>
            <button 
              onClick={() => setActiveTab('history')} 
              className="hover:text-white transition-colors"
            >
              History
            </button>
            <a 
              href="http://127.0.0.1:8000/docs" 
              target="_blank" 
              rel="noreferrer" 
              className="hover:text-white transition-colors"
            >
              API Docs (Swagger)
            </a>
          </div>

          <div>
            <span>Powered by FastAPI, NLTK, yt-dlp & React</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
export default App;
