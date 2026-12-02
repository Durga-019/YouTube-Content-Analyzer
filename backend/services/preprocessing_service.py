import re
import unicodedata
from typing import List, Dict, Any, Tuple
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

# Regional Script Unicode ranges
REGIONAL_SCRIPTS = {
    "Devanagari (Hindi/Marathi)": r'[\u0900-\u097F]',
    "Bengali": r'[\u0980-\u09FF]',
    "Punjabi (Gurmukhi)": r'[\u0A00-\u0A7F]',
    "Gujarati": r'[\u0A80-\u0AFF]',
    "Odia": r'[\u0B00-\u0B7F]',
    "Tamil": r'[\u0B80-\u0BFF]',
    "Telugu": r'[\u0C00-\u0C7F]',
    "Kannada": r'[\u0C80-\u0CFF]',
    "Malayalam": r'[\u0D00-\u0D7F]'
}

ALL_REGIONAL_REGEX = re.compile(
    r'[\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]'
)

# Load English stopwords safely
try:
    ENGLISH_STOPWORDS = set(stopwords.words('english'))
except Exception:
    nltk.download('stopwords', quiet=True)
    ENGLISH_STOPWORDS = set(stopwords.words('english'))

def remove_urls(text: str) -> str:
    if not text:
        return ""
    # Matches http, https, ftp, www, and youtu.be links
    return re.sub(r'https?://\S+|www\.\S+|youtu\.be/\S+', ' ', text)

def remove_emails(text: str) -> str:
    if not text:
        return ""
    return re.sub(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', ' ', text)

def remove_html_tags(text: str) -> str:
    if not text:
        return ""
    return re.sub(r'<[^>]+>', ' ', text)

def remove_emojis(text: str) -> str:
    if not text:
        return ""
    # Emojis, dingbats, and supplementary symbols
    emoji_pattern = re.compile(
        "["
        "\U00010000-\U0010FFFF"
        "\U00002600-\U000027BF"
        "\U0001F300-\U0001F9FF"
        "\U0001FA00-\U0001FAFF"
        "]+",
        flags=re.UNICODE
    )
    return emoji_pattern.sub(' ', text)

def clean_and_normalize_text(text: str) -> str:
    """
    Complete text cleaning pipeline:
    1. Removes URLs
    2. Removes Emails
    3. Removes HTML tags
    4. Removes Emojis
    5. Normalizes whitespace
    """
    if not text:
        return ""
    text = remove_urls(text)
    text = remove_emails(text)
    text = remove_html_tags(text)
    text = remove_emojis(text)
    # Remove control characters
    text = "".join(ch for ch in text if unicodedata.category(ch)[0] != "C" or ch in "\n\t")
    # Normalize multiple whitespace and newlines
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def tokenize_text(text: str) -> List[str]:
    """Tokenize cleaned text into tokens handling both English and Indian scripts."""
    if not text or not text.strip():
        return []
    try:
        return word_tokenize(text)
    except Exception:
        # Fallback regex tokenizer supporting unicode letters
        return re.findall(r'[\w]+', text, flags=re.UNICODE)

def is_valid_word(token: str) -> bool:
    """
    Check if token is a valid word (contains letters/alphabetic chars,
    not purely punctuation or lone digits or symbols).
    """
    if not token or len(token.strip()) == 0:
        return False
    clean = token.strip()
    # Check if has at least one letter character
    has_letter = any(c.isalpha() for c in clean)
    # Exclude pure punctuation
    if not has_letter:
        return False
    # Exclude strings with only punctuation/digits
    if re.match(r'^[\d\W_]+$', clean):
        return False
    return True

def identify_script(word: str) -> str:
    """Detect whether word is English, Regional Indian script, or Mixed/Other."""
    has_english = bool(re.search(r'[a-zA-Z]', word))
    has_regional = bool(ALL_REGIONAL_REGEX.search(word))

    if has_english and not has_regional:
        return "English"
    elif has_regional and not has_english:
        for script_name, pattern in REGIONAL_SCRIPTS.items():
            if re.search(pattern, word):
                return script_name
        return "Regional"
    elif has_english and has_regional:
        return "Mixed/Transliterated"
    return "Other"

def separate_languages(valid_words: List[str]) -> Tuple[List[str], List[str]]:
    """
    Separates valid words into English words and Regional Indian language words.
    English words are normalized to lowercase for uniform NLP analysis.
    """
    english_words: List[str] = []
    regional_words: List[str] = []

    for w in valid_words:
        script = identify_script(w)
        if script == "English":
            english_words.append(w.lower())
        elif script in REGIONAL_SCRIPTS or script == "Regional":
            regional_words.append(w)
        elif bool(ALL_REGIONAL_REGEX.search(w)):
            regional_words.append(w)
        elif re.search(r'^[a-zA-Z]+$', w):
            english_words.append(w.lower())
            
    return english_words, regional_words

def filter_english_stopwords(english_words: List[str]) -> List[str]:
    """Filter English stopwords. Note: never applies English stopwords to regional tokens!"""
    return [w for w in english_words if w.lower() not in ENGLISH_STOPWORDS and len(w) > 1]
