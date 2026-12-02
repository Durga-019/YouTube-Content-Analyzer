import re
from typing import List, Dict, Any
from backend.services.stemming_service import stem_english_word, stem_regional_word
from backend.services.lemmatization_service import lemmatize_english_tokens_with_pos, lemmatize_regional_word
from backend.services.preprocessing_service import identify_script

COMMON_ENGLISH_SUFFIXES = [
    "ization", "isation", "ational", "iveness", "fulness", "ousness",
    "ation", "ition", "ution", "ement", "iment", "fully", "lessly",
    "ing", "ies", "ied", "est", "ful", "less", "ness", "ment", "able",
    "ible", "tion", "sion", "ance", "ence", "ical", "ally", "ized",
    "ised", "izes", "ises", "ed", "ly", "er", "or", "al", "en", "es", "s"
]

def detect_english_suffix(word: str) -> str:
    """Detect morphological suffix from English word."""
    w = word.lower()
    for suffix in COMMON_ENGLISH_SUFFIXES:
        if w.endswith(suffix) and len(w) > len(suffix) + 2:
            return suffix
    return ""

def analyze_morphology(words: List[str], max_items: int = 150) -> List[Dict[str, str]]:
    """
    Perform morphological analysis for words, breaking down each into:
    - word (original)
    - root (lemma)
    - stem (stemmed form)
    - suffix (detected morphological suffix)
    - language (English / Regional script name)
    """
    if not words:
        return []

    # Limit to unique tokens for performance and clean viewing
    seen = set()
    unique_words: List[str] = []
    for w in words:
        w_clean = w.strip()
        if w_clean and w_clean.lower() not in seen and len(unique_words) < max_items:
            seen.add(w_clean.lower())
            unique_words.append(w_clean)

    results: List[Dict[str, str]] = []
    
    # Process English words with POS tags in batch for precision
    english_subset = [w for w in unique_words if identify_script(w) == "English"]
    lemma_pos_data = lemmatize_english_tokens_with_pos(english_subset)
    lemma_map = {w.lower(): lemma for w, _, lemma in lemma_pos_data}

    for word in unique_words:
        script = identify_script(word)
        if script == "English":
            lemma = lemma_map.get(word.lower(), word.lower())
            stem = stem_english_word(word)
            suffix = detect_english_suffix(word)
            results.append({
                "word": word,
                "root": lemma,
                "stem": stem,
                "suffix": suffix,
                "language": "English"
            })
        else:
            stem, suffix = stem_regional_word(word)
            lemma, _ = lemmatize_regional_word(word)
            results.append({
                "word": word,
                "root": lemma,
                "stem": stem,
                "suffix": suffix,
                "language": script
            })

    return results
