from typing import Dict, Any, List, Tuple
from collections import Counter
from backend.services.preprocessing_service import clean_and_normalize_text, tokenize_text, is_valid_word, ENGLISH_STOPWORDS

CATEGORY_TAXONOMY: Dict[str, List[str]] = {
    "Technology & AI": [
        "code", "programming", "software", "developer", "algorithm", "python", "javascript",
        "react", "web", "ai", "artificial intelligence", "machine learning", "nlp", "model",
        "api", "database", "cloud", "computer", "app", "tech", "hardware", "system", "data"
    ],
    "Education & Learning": [
        "tutorial", "learn", "course", "lecture", "student", "class", "study", "exam",
        "school", "college", "university", "math", "physics", "concept", "guide", "training",
        "lesson", "teaching", "education", "theory", "history", "formula", "explain"
    ],
    "Entertainment & Comedy": [
        "funny", "comedy", "joke", "prank", "sketch", "humor", "laugh", "reaction",
        "movie", "film", "actor", "trailer", "cinema", "drama", "show", "parody", "entertainment"
    ],
    "Gaming": [
        "game", "gameplay", "gamer", "gaming", "playstation", "xbox", "nintendo", "pc gaming",
        "stream", "walkthrough", "boss", "multiplayer", "minecraft", "gta", "fps", "esports"
    ],
    "News & Current Affairs": [
        "news", "breaking", "update", "politics", "government", "election", "minister",
        "president", "economy", "crisis", "report", "press", "world", "international", "parliament"
    ],
    "Science & Research": [
        "science", "space", "astronomy", "nasa", "physics", "chemistry", "biology",
        "discovery", "research", "experiment", "universe", "planet", "quantum", "lab", "scientist"
    ],
    "Business & Finance": [
        "business", "money", "invest", "stock", "market", "finance", "startup", "crypto",
        "bitcoin", "profit", "revenue", "strategy", "marketing", "sales", "entrepreneur", "trade"
    ],
    "Health & Fitness": [
        "health", "fitness", "workout", "exercise", "diet", "nutrition", "weight", "gym",
        "muscle", "yoga", "wellness", "medical", "doctor", "healthy", "routine", "cardio"
    ],
    "Food & Cooking": [
        "recipe", "cook", "food", "kitchen", "dish", "chef", "delicious", "bake",
        "restaurant", "taste", "street food", "dinner", "lunch", "breakfast", "meal", "masala"
    ],
    "Travel & Vlogs": [
        "travel", "vlog", "trip", "tour", "explore", "city", "hotel", "flight",
        "journey", "vacation", "resort", "destination", "adventure", "culture", "place"
    ],
    "Music & Audio": [
        "music", "song", "lyrics", "singer", "album", "band", "audio", "track",
        "remix", "beat", "instrumental", "guitar", "piano", "vocals", "soundtrack"
    ],
    "How-To & Lifestyle": [
        "how to", "diy", "tips", "tricks", "lifestyle", "routine", "craft", "design",
        "hack", "fix", "repair", "home", "style", "fashion", "decor"
    ]
}

def classify_video_category(
    title: str,
    description: str,
    transcript: str = "",
    channel: str = "",
    yt_categories: List[str] = None
) -> Dict[str, Any]:
    """
    Classify video content into taxonomy categories using transparent weighted domain keyword scoring.
    """
    full_text = f"{title} {title} {title} {channel} {description} {transcript[:5000]}".lower()
    cleaned = clean_and_normalize_text(full_text)
    tokens = [t.lower() for t in tokenize_text(cleaned) if is_valid_word(t) and t.lower() not in ENGLISH_STOPWORDS]
    token_set = set(tokens)
    token_counts = Counter(tokens)

    category_scores: Dict[str, float] = {}
    category_terms: Dict[str, List[str]] = {}

    for cat_name, keywords in CATEGORY_TAXONOMY.items():
        score = 0.0
        matched_terms = []
        for kw in keywords:
            if " " in kw:
                # Multi-word phrase check
                if kw in cleaned:
                    score += 4.0
                    matched_terms.append(kw)
            else:
                if kw in token_counts:
                    freq = token_counts[kw]
                    # Title matches carry extra weight
                    title_bonus = 2.5 if kw in title.lower() else 1.0
                    score += (1.0 + min(freq, 5) * 0.5) * title_bonus
                    matched_terms.append(kw)
                    
        category_scores[cat_name] = score
        category_terms[cat_name] = matched_terms

    total_score = sum(category_scores.values())
    
    if total_score > 0:
        # Calculate percentage confidence scores
        normalized_scores = {k: round((v / total_score), 4) for k, v in category_scores.items()}
        sorted_cats = sorted(normalized_scores.items(), key=lambda x: x[1], reverse=True)
        top_cat, top_conf = sorted_cats[0]
        top_terms = category_terms.get(top_cat, [])[:8]
    else:
        # Default fallback
        top_cat = "General / Other"
        top_conf = 0.50
        top_terms = []
        normalized_scores = {k: 0.0 for k in CATEGORY_TAXONOMY}
        normalized_scores["General / Other"] = 1.0

    return {
        "predicted_category": top_cat,
        "confidence": float(top_conf),
        "contributing_terms": top_terms,
        "method": "Weighted Domain Keyword & TF-IDF Relevance Scoring",
        "all_scores": normalized_scores
    }
