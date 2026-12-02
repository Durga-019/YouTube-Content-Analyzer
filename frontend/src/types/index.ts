export interface VideoMetadata {
  video_id: string;
  video_url: string;
  title: string;
  description: string;
  channel: string;
  duration_seconds: number | null;
  duration_formatted: string;
  publish_date: string;
  view_count: number | null;
  like_count: number | null;
  comment_count: number | null;
  thumbnail_url: string;
  tags: string[];
  detected_languages: string[];
}

export interface MorphologicalItem {
  word: string;
  root: string;
  stem: string;
  suffix: string;
  language: string;
}

export interface StemLemmaPair {
  original: string;
  stem: string;
  lemma: string;
  pos?: string;
  language: string;
}

export interface TextPreprocessingResult {
  source_name: string;
  original_text: string;
  cleaned_text: string;
  token_count: number;
  valid_word_count: number;
  english_word_count: number;
  regional_word_count: number;
  tokens: string[];
  valid_words: string[];
  english_words: string[];
  regional_words: string[];
  stopword_filtered_english: string[];
  stemmed_english: string[];
  lemmatized_english: string[];
  stemmed_regional: string[];
  lemmatized_regional: string[];
  morphological_analysis: MorphologicalItem[];
  stem_lemma_table: StemLemmaPair[];
}

export interface NgramItem {
  phrase: string;
  frequency: number;
  conditional_probability: number;
  context: string;
  target: string;
}

export interface NgramAnalysisResult {
  source_name: string;
  mode: string;
  total_tokens: number;
  unique_bigrams_count: number;
  unique_trigrams_count: number;
  highest_prob_bigram: NgramItem | null;
  highest_prob_trigram: NgramItem | null;
  top_bigrams: NgramItem[];
  top_trigrams: NgramItem[];
  explanation: string;
}

export interface SummaryResult {
  short_summary: string;
  medium_summary: string;
  detailed_summary: string;
  key_points: string[];
  source_length_words: number;
  summary_length_words: number;
  compression_ratio_pct: number;
  method: string;
  is_available: boolean;
}

export interface KeywordItem {
  keyword: string;
  score: number;
  frequency: number;
}

export interface EntityItem {
  text: string;
  label: string;
  count: number;
}

export interface CategoryClassification {
  predicted_category: string;
  confidence: number;
  contributing_terms: string[];
  method: string;
  all_scores: Record<string, number>;
}

export interface CommentAnalysisItem {
  author: string;
  text: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  sentiment_score: number;
  detected_language: string;
  is_spam: boolean;
  spam_reason: string | null;
  like_count: number;
  published_at: string;
}

export interface SentimentOverview {
  total_comments: number;
  positive_count: number;
  neutral_count: number;
  negative_count: number;
  positive_percentage: number;
  neutral_percentage: number;
  negative_percentage: number;
  average_score: number;
  comments: CommentAnalysisItem[];
  api_available: boolean;
  notice: string | null;
}

export interface SpamOverview {
  total_checked: number;
  spam_count: number;
  ham_count: number;
  spam_percentage: number;
  flagged_comments: CommentAnalysisItem[];
  rules_applied: string[];
}

export interface OverallKPIs {
  total_valid_words: number;
  english_words_count: number;
  regional_words_count: number;
  transcript_words_count: number;
  comments_analyzed_count: number;
  unique_bigrams_count: number;
  unique_trigrams_count: number;
  primary_language: string;
  transcript_available: boolean;
  comments_available: boolean;
}

export interface AnalysisResponse {
  id?: number;
  metadata: VideoMetadata;
  kpis: OverallKPIs;
  text_explorer: {
    title: TextPreprocessingResult;
    description: TextPreprocessingResult;
    transcript: TextPreprocessingResult;
    comments: TextPreprocessingResult;
  };
  ngram_analysis: {
    title: NgramAnalysisResult;
    description: NgramAnalysisResult;
    transcript: NgramAnalysisResult;
    comments: NgramAnalysisResult;
  };
  summary: SummaryResult;
  keywords: KeywordItem[];
  entities: EntityItem[];
  category: CategoryClassification;
  sentiment: SentimentOverview;
  spam: SpamOverview;
  generated_tags: string[];
  status: string;
  warnings: string[];
}

export interface HistoryItem {
  id: number;
  video_id: string;
  video_url: string;
  video_title: string;
  channel_title: string;
  thumbnail_url: string;
  duration: string;
  languages: string;
  word_count: number;
  has_transcript: boolean;
  has_comments: boolean;
  category: string;
  sentiment_summary: string;
  status: string;
  summary_preview: string;
  created_at: string;
}

export interface AnalyzeOptions {
  ngram_mode: 'valid_words' | 'preprocessed_english';
  max_keywords: number;
  summary_ratio: number;
  fetch_comments: boolean;
  max_comments: number;
}
