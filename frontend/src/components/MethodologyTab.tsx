import React from 'react';
import { 
  BookOpen, 
  Cpu, 
  Languages, 
  FileText, 
  CheckCircle2, 
  Sparkles, 
  Layers, 
  ShieldAlert,
  Compass,
  Smile
} from 'lucide-react';

export const MethodologyTab: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-rose-400" />
          <h2 className="text-lg font-bold text-white">NLP & AI Scientific Methodology</h2>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Comprehensive documentation of the text preprocessing pipelines, statistical language models, morphological analyzers, and heuristic classifiers powering the YouTube Content Analyzer.
        </p>
      </div>

      {/* Grid of NLP Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Module 1: Preprocessing & Unicode Separation */}
        <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-rose-400 font-semibold text-xs uppercase tracking-wider">
            <Languages className="w-4 h-4" />
            <span>1. Multilingual Tokenization & Unicode Parsing</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Raw YouTube text passes through regex filters removing URLs (<code className="text-rose-300 font-mono text-[11px]">https?://\S+</code>), emails, HTML tags, and Unicode emojis (<code className="text-rose-300 font-mono text-[11px]">U+10000 - U+10FFFF</code>). Words are validated and segregated into English (<code className="text-indigo-300 font-mono text-[11px]">a-zA-Z</code>) and 10 Indian regional script ranges:
          </p>
          <ul className="text-[11px] text-slate-400 space-y-1 font-mono pl-2 border-l border-slate-800">
            <li>• Devanagari (Hindi / Marathi): \u0900-\u097F</li>
            <li>• Bengali / Assamese: \u0980-\u09FF</li>
            <li>• Tamil: \u0B80-\u0BFF | Telugu: \u0C00-\u0C7F</li>
            <li>• Kannada: \u0C80-\u0CFF | Malayalam: \u0D00-\u0D7F</li>
            <li>• Gujarati: \u0A80-\u0AFF | Punjabi: \u0A00-\u0A7F | Odia: \u0B00-\u0B7F</li>
          </ul>
          <p className="text-[10px] text-slate-500 italic">
            *English stopwords are strictly isolated and never applied to regional Indian tokens.
          </p>
        </div>

        {/* Module 2: Stemming vs Lemmatization */}
        <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>2. Morphological Analysis, Stem & Lemma</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">English:</strong> Combines NLTK <code className="text-indigo-300">PorterStemmer</code> with <code className="text-indigo-300">WordNetLemmatizer</code> guided by Penn Treebank POS tag mapping (Noun, Verb, Adjective, Adverb) to return exact lexical lemmas.
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Regional Languages:</strong> Uses length-ordered suffix stripping (e.g. Hindi <code className="text-amber-300">-ों, -ियां, -े</code>, Marathi <code className="text-amber-300">-्या, -ंचे, -ातून</code>) with root length safeguards and a curated dictionary lemma lookup for Hindi and Marathi inflections.
          </p>
        </div>

        {/* Module 3: N-gram Language Modeling */}
        <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-purple-400 font-semibold text-xs uppercase tracking-wider">
            <Cpu className="w-4 h-4" />
            <span>3. N-gram Statistical Probabilities</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Computes Maximum Likelihood Estimation (MLE) conditional probabilities for bigrams and trigrams without artificial smoothing:
          </p>
          <div className="p-3 rounded-xl bg-slate-950 font-mono text-[11px] text-purple-300 space-y-1">
            <div>P(w₂ | w₁) = Count(w₁, w₂) / Count(w₁)</div>
            <div>P(w₃ | w₁, w₂) = Count(w₁, w₂, w₃) / Count(w₁, w₂)</div>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Provides frequency distributions, highest-probability transitions, and user toggle between raw valid tokens and preprocessed English tokens.
          </p>
        </div>

        {/* Module 4: Extractive Summarization */}
        <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-blue-400 font-semibold text-xs uppercase tracking-wider">
            <FileText className="w-4 h-4" />
            <span>4. Extractive Text Summarization</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Implements a sentence scoring ranking pipeline:
          </p>
          <ul className="text-[11px] text-slate-400 space-y-1 list-disc pl-4">
            <li>Calculates normalized term weights across the entire text</li>
            <li>Calculates sentence salience scores based on keyword density</li>
            <li>Applies a title keyword overlap bonus (1.5x)</li>
            <li>Applies a discourse position weighting decay factor</li>
            <li>Chronologically reconstructs short, medium, and detailed summaries with compression metrics</li>
          </ul>
        </div>

        {/* Module 5: Sentiment & Spam Analytics */}
        <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider">
            <Smile className="w-4 h-4" />
            <span>5. Multilingual Sentiment & Spam Filtering</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Sentiment:</strong> Combines English polarity lexicons with regional sentiment lexicons (Devanagari, Bengali, Tamil, Telugu terms like <span className="text-emerald-300">अच्छा, उत्तम, मस्त, छान, सुंदर</span> vs <span className="text-rose-300">बकवास, खराब, वाईट</span>).
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Spam Detection:</strong> Heuristic rule detector evaluating shortened marketing links (<code className="text-amber-300">bit.ly, t.me, wa.me</code>), duplicate copy-pasted comments, excessive punctuation repetition, and all-caps shouting.
          </p>
        </div>

        {/* Module 6: Topic Classification & Entities */}
        <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-amber-400 font-semibold text-xs uppercase tracking-wider">
            <Compass className="w-4 h-4" />
            <span>6. Category Classification & NER</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Category:</strong> Transparent 12-category domain taxonomy matching weighted domain terminology with confidence scores and signal term attribution.
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">NER:</strong> Statistical Named Entity Recognition identifying PERSON, ORGANIZATION, LOCATION, DATE, and PRODUCT.
          </p>
        </div>

      </div>

    </div>
  );
};
