import re
import math
from typing import List, Dict, Any, Optional, Tuple
import nltk
from nltk.tokenize import sent_tokenize
from backend.services.preprocessing_service import clean_and_normalize_text, tokenize_text, is_valid_word, ENGLISH_STOPWORDS

def split_into_sentences(text: str) -> List[str]:
    """
    Split text into sentences across English and Indian scripts (handling ., ?, !, ।, |, \n).
    Gracefully handles unpunctuated auto-generated transcript streams.
    """
    if not text:
        return []

    # Limit to first 25,000 chars for summarization performance
    sample_text = text[:25000]

    try:
        raw_sents = sent_tokenize(sample_text)
    except Exception:
        raw_sents = re.split(r'(?<=[.!?।|\n])\s+', sample_text)
        
    cleaned_sents = []
    for s in raw_sents:
        sub_sents = re.split(r'[।\n]+', s)
        for sub in sub_sents:
            clean_sub = sub.strip()
            if len(clean_sub) > 15 and any(c.isalpha() for c in clean_sub):
                # If a sentence is extraordinarily long (due to lack of punctuation in auto-captions), chunk it
                words = clean_sub.split()
                if len(words) > 40:
                    for i in range(0, len(words), 30):
                        chunk = " ".join(words[i:i+30])
                        if len(chunk) > 15:
                            cleaned_sents.append(chunk)
                else:
                    cleaned_sents.append(clean_sub)

    # If still no sentence boundaries were detected, chunk text into 25-word segments
    if len(cleaned_sents) <= 1 and len(sample_text.split()) > 30:
        words = sample_text.split()
        cleaned_sents = [" ".join(words[i:i+25]) for i in range(0, min(len(words), 500), 25)]

    return cleaned_sents[:100]

def generate_extractive_summary(
    text: str,
    title: str = "",
    summary_ratio: float = 0.25
) -> Dict[str, Any]:
    """
    Extractive Text Summarization using sentence relevance scoring:
    Scores sentences based on word frequency, title term overlap, and sentence position.
    Generates short, medium, and detailed extractive summaries and key takeaways.
    """
    if not text or len(text.strip()) < 30:
        return {
            "short_summary": text.strip() or "No substantive text available for summarization.",
            "medium_summary": text.strip() or "No substantive text available for summarization.",
            "detailed_summary": text.strip() or "No substantive text available for summarization.",
            "key_points": [text.strip()] if text.strip() else ["No text available."],
            "source_length_words": len(text.split()),
            "summary_length_words": len(text.split()),
            "compression_ratio_pct": 100.0,
            "method": "Extractive Sentence Scoring (Direct)",
            "is_available": bool(text.strip())
        }

    sentences = split_into_sentences(text)
    if len(sentences) <= 2:
        words_count = len(text.split())
        return {
            "short_summary": text.strip(),
            "medium_summary": text.strip(),
            "detailed_summary": text.strip(),
            "key_points": [s.strip() for s in sentences if s.strip()],
            "source_length_words": words_count,
            "summary_length_words": words_count,
            "compression_ratio_pct": 100.0,
            "method": "Extractive Short Text Fallback",
            "is_available": True
        }

    # 1. Calculate word frequencies (excluding stopwords)
    cleaned_full = clean_and_normalize_text(text[:25000])
    tokens = [t.lower() for t in tokenize_text(cleaned_full) if is_valid_word(t) and t.lower() not in ENGLISH_STOPWORDS]
    
    if not tokens:
        tokens = [t.lower() for t in tokenize_text(cleaned_full) if is_valid_word(t)]
        
    word_freq: Dict[str, int] = {}
    for t in tokens:
        word_freq[t] = word_freq.get(t, 0) + 1
        
    max_freq = max(word_freq.values()) if word_freq else 1
    word_weights = {w: count / max_freq for w, count in word_freq.items()}

    # 2. Title keywords for boosted relevance
    title_words = set(t.lower() for t in tokenize_text(title) if is_valid_word(t) and t.lower() not in ENGLISH_STOPWORDS)

    # 3. Score each sentence
    sentence_scores: List[Tuple[int, str, float]] = []
    total_sentences = len(sentences)

    for idx, sent in enumerate(sentences):
        sent_tokens = [t.lower() for t in tokenize_text(sent) if is_valid_word(t)]
        if not sent_tokens:
            continue
            
        # Base frequency score
        raw_score = sum(word_weights.get(t, 0.0) for t in sent_tokens)
        normalized_score = raw_score / (math.sqrt(len(sent_tokens)) + 1e-5)
        
        # Position weight (earlier sentences carry natural topical weight)
        position_weight = 1.0 + (1.0 - (idx / total_sentences)) * 0.3
        
        # Title term bonus
        title_overlap = sum(1.5 for t in sent_tokens if t in title_words)
        
        final_score = (normalized_score + title_overlap) * position_weight
        sentence_scores.append((idx, sent, final_score))

    # Rank sentences
    ranked_by_score = sorted(sentence_scores, key=lambda x: x[2], reverse=True)
    
    # Select counts for different lengths
    k_short = max(1, min(3, len(sentences) // 4))
    k_med = max(2, min(5, len(sentences) // 3))
    k_detailed = max(3, min(8, int(len(sentences) * max(summary_ratio, 0.3))))

    def build_summary_text(k: int) -> str:
        top_k = ranked_by_score[:k]
        # Reorder chronologically
        in_order = sorted(top_k, key=lambda x: x[0])
        return " ".join(s[1] for s in in_order)

    short_summary = build_summary_text(k_short)
    medium_summary = build_summary_text(k_med)
    detailed_summary = build_summary_text(k_detailed)

    # Key points from top 4 unique sentences
    key_points = [s[1] for s in sorted(ranked_by_score[:4], key=lambda x: x[0])]

    source_word_count = len(text.split())
    summary_word_count = len(medium_summary.split())
    compression_pct = round((summary_word_count / source_word_count) * 100, 1) if source_word_count > 0 else 100.0

    return {
        "short_summary": short_summary,
        "medium_summary": medium_summary,
        "detailed_summary": detailed_summary,
        "key_points": key_points,
        "source_length_words": source_word_count,
        "summary_length_words": summary_word_count,
        "compression_ratio_pct": compression_pct,
        "method": "Extractive TF-IDF & Position-Weighted Sentence Ranking",
        "is_available": True
    }

