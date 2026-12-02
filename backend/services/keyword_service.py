from typing import List, Dict, Any
from collections import Counter
import math
from backend.services.preprocessing_service import clean_and_normalize_text, tokenize_text, is_valid_word, ENGLISH_STOPWORDS, identify_script

ADDITIONAL_NOISE_WORDS = {
    "video", "youtube", "like", "subscribe", "channel", "share", "comment", "link",
    "watch", "view", "thanks", "hello", "guys", "please", "also", "get", "one", "would",
    "see", "know", "use", "make", "good", "great", "time", "new", "today"
}

def extract_keywords(
    text: str,
    top_n: int = 15,
    title: str = ""
) -> List[Dict[str, Any]]:
    """
    Extract key terms and phrases using frequency-weighted statistical TF-IDF ranking.
    Filters common English stopwords, conversational noise, and generates relevance scores.
    """
    if not text or len(text.strip()) < 5:
        return []

    cleaned = clean_and_normalize_text(text)
    raw_tokens = tokenize_text(cleaned)
    
    # 1. Collect valid meaningful tokens
    tokens: List[str] = []
    for t in raw_tokens:
        if is_valid_word(t) and len(t) > 2:
            t_low = t.lower()
            script = identify_script(t)
            # Only filter stopwords if English
            if script == "English" and (t_low in ENGLISH_STOPWORDS or t_low in ADDITIONAL_NOISE_WORDS):
                continue
            tokens.append(t_low)

    if not tokens:
        return []

    # Frequency counts
    term_counts = Counter(tokens)
    total_terms = len(tokens)
    
    # Title tokens for boost
    title_terms = set(t.lower() for t in tokenize_text(title) if is_valid_word(t))

    # Also compute common 2-word keyphrases (bigram candidates)
    phrase_counts = Counter()
    for i in range(len(tokens) - 1):
        p = f"{tokens[i]} {tokens[i+1]}"
        phrase_counts[p] += 1

    keyword_scored = {}
    
    # Score unigrams
    for term, count in term_counts.items():
        # Term Frequency
        tf = count / total_terms
        # Pseudo-IDF penalty for single occurrence if long document
        idf = math.log(1.0 + (total_terms / (count + 1)))
        # Title boost
        boost = 1.6 if term in title_terms else 1.0
        score = tf * idf * boost * 100
        keyword_scored[term] = {
            "keyword": term,
            "score": round(score, 3),
            "frequency": count
        }

    # Add strong recurring 2-word phrases if frequency >= 2
    for phrase, count in phrase_counts.items():
        if count >= 2:
            p_terms = phrase.split()
            boost = 2.0 if any(pt in title_terms for pt in p_terms) else 1.2
            score = (count / (total_terms / 2)) * math.log(1.0 + (total_terms / (count + 1))) * boost * 120
            keyword_scored[phrase] = {
                "keyword": phrase,
                "score": round(score, 3),
                "frequency": count
            }

    # Sort by score descending
    sorted_keywords = sorted(
        keyword_scored.values(),
        key=lambda x: (x["score"], x["frequency"]),
        reverse=True
    )

    return sorted_keywords[:top_n]
