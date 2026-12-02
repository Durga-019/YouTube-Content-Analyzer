from typing import List, Dict, Any, Tuple
import re
from backend.services.preprocessing_service import identify_script, clean_and_normalize_text

# English sentiment lexicons
POSITIVE_ENGLISH = {
    "good", "great", "excellent", "awesome", "amazing", "love", "loved", "best",
    "wonderful", "helpful", "clear", "thank", "thanks", "perfect", "fantastic",
    "superb", "brilliant", "informative", "enjoyed", "valuable", "appreciate",
    "insightful", "outstanding", "masterpiece", "gem", "congrats", "congratulations",
    "inspiring", "inspired", "clean", "easy", "legend", "fire", "cool", "nice"
}

NEGATIVE_ENGLISH = {
    "bad", "terrible", "horrible", "worst", "awful", "poor", "waste", "boring",
    "useless", "confusing", "fake", "clickbait", "dislike", "hate", "hated",
    "wrong", "error", "misleading", "disappointed", "disappointing", "trash",
    "garbage", "stupid", "annoying", "problem", "broken", "scam", "shame"
}

# Regional positive and negative terms (Hindi, Marathi, Bengali, Tamil, Telugu, etc.)
REGIONAL_POSITIVE = {
    "अच्छा", "बहुत अच्छा", "सुंदर", "बढ़िया", "शानदार", "उत्कृष्ट", "धन्यवाद", "आभार",
    "लाजवाब", "मस्त", "छान", "उत्तम", "अप्रतिम", "सुंदर", "खूप छान", "भारी", "मस्तच",
    "ভালো", "দারুণ", "সুন্দর", "ধন্যবাদ", "നല്ലത്", "മികച്ച", "നന്ദി",
    "நல்லது", "அருமை", "நன்றி", "మంచిది", "ధన్యవాదాలు", "బాగుంది", "ಧನ್ಯವಾದ", "ಉತ್ತಮ"
}

REGIONAL_NEGATIVE = {
    "बुरा", "खराब", "बकवास", "बेकार", "गलत", "धोखा", "घटिया", "फालतू",
    "वाईट", "बकवास", "घाणेरडे", "चूक", "खोटे", "খারাপ", "বাজে", "ভুল",
    "మోసం", "చెడ్డది", "மோசம்", "தவறு", "ಕೆಟ್ಟ"
}

def analyze_single_comment_sentiment(text: str) -> Tuple[str, float, str]:
    """
    Analyze sentiment of a single comment.
    Returns (sentiment_label: 'positive' | 'neutral' | 'negative', score: float [-1.0 to 1.0], detected_language).
    """
    if not text:
        return "neutral", 0.0, "Unknown"

    cleaned = clean_and_normalize_text(text).lower()
    script = identify_script(text)

    score = 0.0
    words = re.findall(r'[\w]+', cleaned, flags=re.UNICODE)

    pos_hits = 0
    neg_hits = 0

    if script == "English":
        for w in words:
            if w in POSITIVE_ENGLISH:
                pos_hits += 1
            elif w in NEGATIVE_ENGLISH:
                neg_hits += 1
    else:
        # Check both regional terms and romanized English loan words
        for reg_pos in REGIONAL_POSITIVE:
            if reg_pos in text:
                pos_hits += 1.5
        for reg_neg in REGIONAL_NEGATIVE:
            if reg_neg in text:
                neg_hits += 1.5
        for w in words:
            if w in POSITIVE_ENGLISH:
                pos_hits += 1
            elif w in NEGATIVE_ENGLISH:
                neg_hits += 1

    total_hits = pos_hits + neg_hits
    if total_hits > 0:
        score = (pos_hits - neg_hits) / total_hits
    else:
        score = 0.0

    # Determine classification label
    if score >= 0.2:
        label = "positive"
    elif score <= -0.2:
        label = "negative"
    else:
        label = "neutral"

    return label, round(score, 3), script

def analyze_comments_sentiment(raw_comments: List[Dict[str, Any]], notice: str = None) -> Dict[str, Any]:
    """
    Aggregate sentiment analysis across all fetched comments.
    """
    if not raw_comments:
        return {
            "total_comments": 0,
            "positive_count": 0,
            "neutral_count": 0,
            "negative_count": 0,
            "positive_percentage": 0.0,
            "neutral_percentage": 0.0,
            "negative_percentage": 0.0,
            "average_score": 0.0,
            "comments": [],
            "api_available": False,
            "notice": notice or "No comments available for analysis."
        }

    analyzed_items = []
    pos_count = 0
    neu_count = 0
    neg_count = 0
    total_score = 0.0

    for c in raw_comments:
        text = c.get("text", "")
        author = c.get("author", "Anonymous")
        sentiment, score, lang = analyze_single_comment_sentiment(text)
        
        if sentiment == "positive":
            pos_count += 1
        elif sentiment == "negative":
            neg_count += 1
        else:
            neu_count += 1
            
        total_score += score

        analyzed_items.append({
            "author": author,
            "text": text,
            "sentiment": sentiment,
            "sentiment_score": score,
            "detected_language": lang,
            "is_spam": False,
            "spam_reason": None,
            "like_count": c.get("like_count", 0),
            "published_at": c.get("published_at", "")
        })

    total = len(analyzed_items)
    avg_score = round(total_score / total, 3) if total > 0 else 0.0

    return {
        "total_comments": total,
        "positive_count": pos_count,
        "neutral_count": neu_count,
        "negative_count": neg_count,
        "positive_percentage": round((pos_count / total) * 100, 1) if total > 0 else 0.0,
        "neutral_percentage": round((neu_count / total) * 100, 1) if total > 0 else 0.0,
        "negative_percentage": round((neg_count / total) * 100, 1) if total > 0 else 0.0,
        "average_score": avg_score,
        "comments": analyzed_items,
        "api_available": True,
        "notice": None
    }
