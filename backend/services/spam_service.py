import re
from typing import List, Dict, Any
from collections import Counter

SPAM_KEYWORDS = [
    r'\bsub(?:scribe)?\s+to\s+my\s+channel\b',
    r'\bsub4sub\b',
    r'\bcheck\s+(?:my\s+)?bio\b',
    r'\blink\s+in\s+bio\b',
    r'\bfree\s+(?:robux|v-bucks|crypto|money|gift\s*card)\b',
    r'\bearn\s+\$?\d+\s*(?:daily|weekly|a\s+day)\b',
    r'\bwhatsapp\s*(?:me|\+|\:|\b)',
    r'\btelegram\s*(?:\:|\@|\b)',
    r'\bt\.me\/',
    r'\bbit\.ly\/',
    r'\btinyurl\.com\/',
    r'\bwa\.me\/',
    r'\binvestment\s+platform\b',
    r'\bprofit\s+guaranteed\b',
    r'\bpassive\s+income\b'
]

def detect_spam_comments(comments: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Detect potential spam in comments using transparent heuristic rules.
    Flags reasons: Promotional URLs, Spam trigger phrases, Excessive character/emoji repetition,
    Duplicate comments, or All-caps shouting.
    """
    if not comments:
        return {
            "total_checked": 0,
            "spam_count": 0,
            "ham_count": 0,
            "spam_percentage": 0.0,
            "flagged_comments": [],
            "rules_applied": [
                "Promotional and Shortened URL Detection",
                "Spam & Scam Trigger Keyword Patterns",
                "Excessive Character and Emoji Repetition",
                "Duplicate Identical Comment Detection",
                "Excessive Uppercase Text"
            ]
        }

    # Count comment text frequencies to detect exact duplicates
    text_counts = Counter([c.get("text", "").strip().lower() for c in comments if c.get("text")])

    flagged_list = []
    spam_count = 0

    for item in comments:
        text = item.get("text", "")
        author = item.get("author", "Anonymous")
        is_spam = False
        reasons = []

        # 1. Check duplicate copies
        t_clean = text.strip().lower()
        if text_counts[t_clean] > 1 and len(t_clean) > 10:
            is_spam = True
            reasons.append("Duplicate identical comment posted multiple times")

        # 2. Check spam keywords & links
        for pattern in SPAM_KEYWORDS:
            if re.search(pattern, text, re.IGNORECASE):
                is_spam = True
                reasons.append(f"Contains promotional pattern or suspicious link")
                break

        # 3. Excessive repeated characters (e.g. 'aaaaaa', '!!!!!!!', '$$$$$$')
        if re.search(r'(.)\1{6,}', text):
            is_spam = True
            reasons.append("Excessive character repetition")

        # 4. Excessive uppercase shouting
        letters = [ch for ch in text if ch.isalpha()]
        if len(letters) >= 20:
            upper_ratio = sum(1 for ch in letters if ch.isupper()) / len(letters)
            if upper_ratio > 0.85:
                is_spam = True
                reasons.append("Excessive uppercase text (>85% uppercase)")

        # Update item in-place if flagged
        if is_spam:
            spam_count += 1
            item["is_spam"] = True
            item["spam_reason"] = "; ".join(reasons)
            flagged_list.append(item)
        else:
            item["is_spam"] = False
            item["spam_reason"] = None

    total = len(comments)
    ham_count = total - spam_count
    spam_pct = round((spam_count / total) * 100, 1) if total > 0 else 0.0

    return {
        "total_checked": total,
        "spam_count": spam_count,
        "ham_count": ham_count,
        "spam_percentage": spam_pct,
        "flagged_comments": flagged_list,
        "rules_applied": [
            "Promotional and Shortened URL Detection",
            "Spam & Scam Trigger Keyword Patterns",
            "Excessive Character and Emoji Repetition",
            "Duplicate Identical Comment Detection",
            "Excessive Uppercase Text"
        ]
    }
