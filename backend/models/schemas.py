from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any

class AnalyzeRequest(BaseModel):
    url: str = Field(..., description="YouTube video URL")
    ngram_mode: str = Field("valid_words", description="'valid_words' or 'preprocessed_english'")
    max_keywords: int = Field(15, ge=5, le=50, description="Max keywords to extract")
    summary_ratio: float = Field(0.25, ge=0.1, le=0.5, description="Extractive summary ratio")
    fetch_comments: bool = Field(True, description="Whether to attempt fetching comments")
    max_comments: int = Field(50, ge=10, le=200, description="Max comments to fetch and analyze")

class VideoMetadata(BaseModel):
    video_id: str
    video_url: str
    title: str
    description: str
    channel: str
    duration_seconds: Optional[int] = None
    duration_formatted: str = "N/A"
    publish_date: str = "N/A"
    view_count: Optional[int] = None
    like_count: Optional[int] = None
    comment_count: Optional[int] = None
    thumbnail_url: str = ""
    tags: List[str] = []
    detected_languages: List[str] = []

class StemLemmaPair(BaseModel):
    original: str
    stem: str
    lemma: str
    pos: Optional[str] = None
    language: str

class MorphologicalItem(BaseModel):
    word: str
    root: str
    stem: str
    suffix: str
    language: str

class TextPreprocessingResult(BaseModel):
    source_name: str
    original_text: str
    cleaned_text: str
    token_count: int
    valid_word_count: int
    english_word_count: int
    regional_word_count: int
    tokens: List[str]
    valid_words: List[str]
    english_words: List[str]
    regional_words: List[str]
    stopword_filtered_english: List[str]
    stemmed_english: List[str]
    lemmatized_english: List[str]
    stemmed_regional: List[str]
    lemmatized_regional: List[str]
    morphological_analysis: List[MorphologicalItem]
    stem_lemma_table: List[StemLemmaPair]

class NgramItem(BaseModel):
    phrase: str
    frequency: int
    conditional_probability: float
    context: str
    target: str

class NgramAnalysisResult(BaseModel):
    source_name: str
    mode: str
    total_tokens: int
    unique_bigrams_count: int
    unique_trigrams_count: int
    highest_prob_bigram: Optional[NgramItem] = None
    highest_prob_trigram: Optional[NgramItem] = None
    top_bigrams: List[NgramItem] = []
    top_trigrams: List[NgramItem] = []
    explanation: str

class SummaryResult(BaseModel):
    short_summary: str
    medium_summary: str
    detailed_summary: str
    key_points: List[str]
    source_length_words: int
    summary_length_words: int
    compression_ratio_pct: float
    method: str
    is_available: bool

class KeywordItem(BaseModel):
    keyword: str
    score: float
    frequency: int

class EntityItem(BaseModel):
    text: str
    label: str
    count: int

class CategoryClassification(BaseModel):
    predicted_category: str
    confidence: float
    contributing_terms: List[str]
    method: str
    all_scores: Dict[str, float]

class CommentAnalysisItem(BaseModel):
    author: str
    text: str
    sentiment: str
    sentiment_score: float
    detected_language: str
    is_spam: bool
    spam_reason: Optional[str] = None
    like_count: int = 0
    published_at: str = ""

class SentimentOverview(BaseModel):
    total_comments: int
    positive_count: int
    neutral_count: int
    negative_count: int
    positive_percentage: float
    neutral_percentage: float
    negative_percentage: float
    average_score: float
    comments: List[CommentAnalysisItem]
    api_available: bool
    notice: Optional[str] = None

class SpamOverview(BaseModel):
    total_checked: int
    spam_count: int
    ham_count: int
    spam_percentage: float
    flagged_comments: List[CommentAnalysisItem]
    rules_applied: List[str]

class OverallKPIs(BaseModel):
    total_valid_words: int
    english_words_count: int
    regional_words_count: int
    transcript_words_count: int
    comments_analyzed_count: int
    unique_bigrams_count: int
    unique_trigrams_count: int
    primary_language: str
    transcript_available: bool
    comments_available: bool

class AnalysisResponse(BaseModel):
    id: Optional[int] = None
    metadata: VideoMetadata
    kpis: OverallKPIs
    text_explorer: Dict[str, TextPreprocessingResult] # title, description, transcript, comments
    ngram_analysis: Dict[str, NgramAnalysisResult]
    summary: SummaryResult
    keywords: List[KeywordItem]
    entities: List[EntityItem]
    category: CategoryClassification
    sentiment: SentimentOverview
    spam: SpamOverview
    generated_tags: List[str]
    status: str
    warnings: List[str] = []

class HistoryItem(BaseModel):
    id: int
    video_id: str
    video_url: str
    video_title: str
    channel_title: str
    thumbnail_url: str
    duration: str
    languages: str
    word_count: int
    has_transcript: bool
    has_comments: bool
    category: str
    sentiment_summary: str
    status: str
    summary_preview: str
    created_at: str
