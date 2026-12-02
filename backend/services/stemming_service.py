import re
from typing import List, Dict, Tuple, Optional
import nltk
from nltk.stem import PorterStemmer

try:
    porter_stemmer = PorterStemmer()
except Exception:
    porter_stemmer = None

# Regional language suffix dictionaries ordered from longest suffix to shortest
REGIONAL_SUFFIXES: Dict[str, List[str]] = {
    "hindi": [
        "ीकरण", "ात्मक", "पूर्वक", "शीलता", "वादी", "दार", "कार", "कारी", "वान", "वती",
        "ियां", "ियों", "ों", "ें", "ायें", "ाया", "ाये", "ायी", "ाकर", "ाता", "ाती",
        "ाते", "ाया", "ाऊ", "ाक", "ाना", "ानी", "ाने", "कर", "ना", "ने", "नी",
        "ता", "ते", "ती", "या", "ये", "यी", "ी", "े", "ा", "ो", "ूं"
    ],
    "marathi": [
        "्यांच्या", "्यांचे", "ातून", "ातील", "ासाठी", "ाकडे", "ाबाबत", "ावरून", "ासमोर",
        "पणा", "वंत", "कारी", "दार", "शील", "ेखील", "्यावर", "्यांना", "्यांशी",
        "णार", "णारे", "णारी", "णारा", "लेले", "लेली", "लेला", "लेलो", "णी", "णे",
        "यात", "्यात", "ात", "्या", "चे", "च्या", "ची", "चा", "ला", "ना", "ने", "नी", "स", "त"
    ],
    "bengali": [
        "গুলো", "গুলি", "খানা", "খানি", "দের", "ের", "তে", "রা", "য়ে", "িত", "বান", "ময়",
        "শীল", "জনক", "কারী", "হীন", "ভাবে", "পূর্বক", "কে", "রে", "এ", "য়", "ও"
    ],
    "tamil": [
        "களில்", "களுக்கு", "களின்", "களை", "ங்கள்", "கள்", "ஆல்", "உடன்", "இல்", "இடம்",
        "க்கு", "ஐ", "உடைய", "ஆன்", "ஆள்", "ஆர்", "அது", "என்று", "ஆக", "என", "ஓடு"
    ],
    "telugu": [
        "నుండి", "కోసం", "యొక్క", "లోపల", "వరకు", "వారి", "గారు", "లను", "లకు", "లతో",
        "లు", "ను", "ని", "కు", "కి", "లో", "తో", "చే", "డ", "ము", "వు"
    ],
    "kannada": [
        "ಗಳಿಂದ", "ಗಳಲ್ಲಿ", "ಗಳಿಗೆ", "ಗಳನ್ನು", "ಗಳು", "ವನ್ನು", "ಯನ್ನು", "ಇಂದ", "ಅನ್ನು",
        "ರಲ್ಲಿ", "ದಲ್ಲಿ", "ಗೆ", "ಕ್ಕೆ", "ರ", "ದ", "ರು", "ವರು"
    ],
    "malayalam": [
        "കളിൽ", "കൾക്ക്", "കളെ", "ങ്ങളുടെ", "ങ്ങൾ", "കൾ", "ഇൽ", "യിൽ", "ആൽ", "ഓട്",
        "ന്", "ന്റെ", "ടെ", "ആയി", "ഉം", "ഏ"
    ],
    "gujarati": [
        "વાળા", "વાળી", "વાળું", "વાળાં", "ઓથી", "ઓમાં", "ઓને", "ઓ", "માં", "થી",
        "નો", "ની", "નું", "ના", "ને", "એ", "વું", "તાં", "તો", "તી", "તા"
    ],
    "punjabi": [
        "ਵਾਲਾ", "ਵਾਲੀ", "ਵਾਲੇ", "ਵਾਲੀਆਂ", "ਆਂ", "ੋਂ", "ਾਂ", "ਦੇ", "ਦੀ", "ਦਾ",
        "ਦਿਆਂ", "ੀਆਂ", "ੀ", "ਾ", "ੇ", "ੋ", "ਣ", "ਣਾ", "ਣੀ"
    ],
    "odia": [
        "ମାନଙ୍କର", "ମାନଙ୍କୁ", "ମାନେ", "ଗୁଡ଼ିକ", "ଙ୍କର", "ଙ୍କୁ", "ରେ", "ଠାରୁ", "ର",
        "କୁ", "ଙ୍କ", "ଟି", "ଟା", "ଏ", "ଇ"
    ]
}

def stem_english_word(word: str) -> str:
    """Stem an English word using PorterStemmer."""
    if not word:
        return ""
    if porter_stemmer:
        return porter_stemmer.stem(word.lower())
    return word.lower()

def stem_english_words(words: List[str]) -> List[str]:
    """Stem a list of English words."""
    return [stem_english_word(w) for w in words]

def stem_regional_word(word: str, language_hint: Optional[str] = None) -> Tuple[str, str]:
    """
    Stem a regional Indian language word using rule-based suffix stripping.
    Returns (stemmed_word, detected_suffix).
    Guarantees at least 2 characters remain to prevent over-stemming.
    """
    if not word or len(word) <= 2:
        return word, ""

    # Check specific language list if hint provided, otherwise check all regional suffixes
    suffixes_to_check: List[str] = []
    if language_hint and language_hint.lower() in REGIONAL_SUFFIXES:
        suffixes_to_check = REGIONAL_SUFFIXES[language_hint.lower()]
    else:
        # Combine all regional suffixes, ordered by length descending
        combined = []
        for s_list in REGIONAL_SUFFIXES.values():
            combined.extend(s_list)
        # Remove duplicates while maintaining sorted length
        suffixes_to_check = sorted(list(set(combined)), key=len, reverse=True)

    for suffix in suffixes_to_check:
        if word.endswith(suffix):
            stem_candidate = word[:-len(suffix)]
            if len(stem_candidate) >= 2:
                return stem_candidate, suffix

    return word, ""

def stem_regional_words(words: List[str]) -> List[str]:
    """Stem a list of regional words."""
    return [stem_regional_word(w)[0] for w in words]
