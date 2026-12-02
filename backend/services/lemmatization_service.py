from typing import List, Dict, Tuple, Optional
import nltk
from nltk.stem import WordNetLemmatizer
from nltk.corpus import wordnet
from backend.services.stemming_service import stem_regional_word

try:
    lemmatizer = WordNetLemmatizer()
except Exception:
    nltk.download('wordnet', quiet=True)
    lemmatizer = WordNetLemmatizer()

def get_wordnet_pos(treebank_tag: str) -> str:
    """Map Penn Treebank POS tag to WordNet POS tag."""
    if treebank_tag.startswith('J'):
        return wordnet.ADJ
    elif treebank_tag.startswith('V'):
        return wordnet.VERB
    elif treebank_tag.startswith('N'):
        return wordnet.NOUN
    elif treebank_tag.startswith('R'):
        return wordnet.ADV
    else:
        return wordnet.NOUN

# Curated regional lemma dictionary for Hindi and Marathi
REGIONAL_LEMMA_DICT: Dict[str, str] = {
    # Hindi Verbs & Nouns
    "करता": "करना", "करती": "करना", "करते": "करना", "किया": "करना", "किए": "करना", "की": "करना", "करेंगे": "करना",
    "जाता": "जाना", "जाती": "जाना", "जाते": "जाना", "गया": "जाना", "गए": "जाना", "गई": "जाना", "जाएगा": "जाना",
    "आता": "आना", "आती": "आना", "आते": "आना", "आया": "आना", "आए": "आना", "आई": "आना", "आएगा": "आना",
    "होता": "होना", "होती": "होना", "होते": "होना", "हुआ": "होना", "हुए": "होना", "हुई": "होना", "होगी": "होना", "होगा": "होना",
    "देता": "देना", "देती": "देना", "देते": "देना", "दिया": "देना", "दिए": "देना", "दी": "देना",
    "लेता": "लेना", "लेती": "लेना", "लेते": "लेना", "लिया": "लेना", "लिए": "लेना", "ली": "लेना",
    "बोलता": "बोलना", "बोलती": "बोलना", "बोलते": "बोलना", "बोला": "बोलना", "बोले": "बोलना",
    "देखता": "देखना", "देखती": "देखना", "देखते": "देखना", "देखा": "देखना", "देखे": "देखना", "देखी": "देखना",
    "समझता": "समझना", "समझती": "समझना", "समझा": "समझना", "समझे": "समझना",
    "किताबें": "किताब", "किताबों": "किताब",
    "बातें": "बात", "बातों": "बात",
    "आंखें": "आंख", "आंखों": "आंख",
    "लड़के": "लड़का", "लड़कों": "लड़का", "लड़कियां": "लड़की", "लड़कियों": "लड़की",
    "गाड़ियां": "गाड़ी", "गाड़ियों": "गाड़ी",
    "भाषाएं": "भाषा", "भाषाओं": "भाषा",
    "देशों": "देश", "शहरों": "शहर", "मित्रों": "मित्र", "दोस्तों": "दोस्त",
    "विद्यार्थियों": "विद्यार्थी", "शिक्षकों": "शिक्षक",
    
    # Marathi Verbs & Nouns
    "करतो": "करणे", "करते": "करणे", "करतात": "करणे", "केले": "करणे", "केली": "करणे", "केला": "करणे", "करणार": "करणे",
    "जातो": "जाणे", "जाते": "जाणे", "जातात": "जाणे", "गेले": "जाणे", "गेली": "जाणे", "गेला": "जाणे",
    "येतो": "येणे", "येते": "येणे", "येतात": "येणे", "आले": "येणे", "आली": "येणे", "आला": "येणे",
    "आहेत": "असणे", "होता": "असणे", "होती": "असणे", "होते": "असणे", "असेल": "असणे",
    "पाहतो": "पाहणे", "पाहते": "पाहणे", "पाहिले": "पाहणे", "पाहिली": "पाहणे",
    "सांगतो": "सांगणे", "सांगते": "सांगणे", "सांगितले": "सांगणे",
    "मुले": "मुलगा", "मुलांचे": "मुलगा", "मुलांना": "मुलगा", "मुली": "मुलगी", "मुलींची": "मुलगी",
    "पुस्तके": "पुस्तक", "पुस्तकांची": "पुस्तक", "पुस्तकात": "पुस्तक",
    "गोष्टी": "गोष्ट", "गोष्टींची": "गोष्ट",
    "मित्रांना": "मित्र", "मित्रांचे": "मित्र", "मित्रांशी": "मित्र",
    "घरात": "घर", "घराचे": "घर", "घराकडे": "घर",
    "गावात": "गाव", "गावातील": "गाव", "गावाकडे": "गाव"
}

def lemmatize_english_tokens_with_pos(tokens: List[str]) -> List[Tuple[str, str, str]]:
    """
    Lemmatize English tokens using WordNet with accurate POS tagging.
    Returns List of (original_word, pos_tag, lemma).
    """
    if not tokens:
        return []
        
    try:
        pos_tags = nltk.pos_tag(tokens)
    except Exception:
        pos_tags = [(w, 'NN') for w in tokens]
        
    results: List[Tuple[str, str, str]] = []
    for word, tag in pos_tags:
        w_clean = word.lower()
        wn_pos = get_wordnet_pos(tag)
        try:
            lemma = lemmatizer.lemmatize(w_clean, pos=wn_pos)
        except Exception:
            lemma = w_clean
        results.append((word, tag, lemma))
        
    return results

def lemmatize_english_words(words: List[str]) -> List[str]:
    """Lemmatize a list of English words."""
    triplets = lemmatize_english_tokens_with_pos(words)
    return [lemma for _, _, lemma in triplets]

def lemmatize_regional_word(word: str) -> Tuple[str, str]:
    """
    Lemmatize a regional Indian word using dictionary lookup and suffix fallback.
    Returns (lemma, method_description).
    """
    if not word:
        return "", "empty"
        
    clean = word.strip()
    if clean in REGIONAL_LEMMA_DICT:
        return REGIONAL_LEMMA_DICT[clean], "dictionary_match"
        
    # Suffix reduction fallback root
    stemmed_root, suffix = stem_regional_word(clean)
    if suffix:
        return stemmed_root, "suffix_reduction_fallback"
        
    return clean, "base_form"

def lemmatize_regional_words(words: List[str]) -> List[str]:
    """Lemmatize a list of regional words."""
    return [lemmatize_regional_word(w)[0] for w in words]
