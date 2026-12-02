from collections import Counter
from typing import List, Dict, Any, Optional

def compute_ngram_model(tokens: List[str], max_top: int = 20, mode_label: str = "valid_words") -> Dict[str, Any]:
    """
    Compute Bigram and Trigram Language Model statistics and conditional probabilities:
    - Bigram Conditional Probability: P(w2 | w1) = Count(w1, w2) / Count(w1)
    - Trigram Conditional Probability: P(w3 | w1, w2) = Count(w1, w2, w3) / Count(w1, w2)
    """
    if not tokens or len(tokens) == 0:
        return {
            "source_name": "",
            "mode": mode_label,
            "total_tokens": 0,
            "unique_bigrams_count": 0,
            "unique_trigrams_count": 0,
            "highest_prob_bigram": None,
            "highest_prob_trigram": None,
            "top_bigrams": [],
            "top_trigrams": [],
            "explanation": "No tokens available for n-gram statistical modeling."
        }

    # Clean lowercased tokens for n-gram frequency counts
    clean_tokens = [t.lower() for t in tokens if t.strip()]
    total_tokens = len(clean_tokens)

    # 1. Unigram counts
    unigram_counts = Counter(clean_tokens)

    # 2. Bigrams
    bigrams = []
    bigram_counts = Counter()
    for i in range(len(clean_tokens) - 1):
        w1, w2 = clean_tokens[i], clean_tokens[i + 1]
        bg = (w1, w2)
        bigrams.append(bg)
        bigram_counts[bg] += 1

    unique_bigrams_count = len(bigram_counts)

    # 3. Trigrams
    trigrams = []
    trigram_counts = Counter()
    for i in range(len(clean_tokens) - 2):
        w1, w2, w3 = clean_tokens[i], clean_tokens[i + 1], clean_tokens[i + 2]
        tg = (w1, w2, w3)
        trigrams.append(tg)
        trigram_counts[tg] += 1

    unique_trigrams_count = len(trigram_counts)

    # Calculate bigram statistics
    bigram_results = []
    for (w1, w2), count in bigram_counts.items():
        w1_count = unigram_counts.get(w1, 1)
        prob = count / w1_count if w1_count > 0 else 0.0
        bigram_results.append({
            "phrase": f"{w1} {w2}",
            "frequency": count,
            "conditional_probability": round(prob, 4),
            "context": w1,
            "target": w2
        })

    # Sort bigrams by frequency desc, then probability desc
    sorted_bigrams = sorted(
        bigram_results,
        key=lambda x: (x["frequency"], x["conditional_probability"]),
        reverse=True
    )
    top_bigrams = sorted_bigrams[:max_top]
    
    # Identify highest probability bigram (prefer higher frequency ties)
    highest_prob_bigram = None
    if bigram_results:
        highest_prob_bigram = max(
            bigram_results,
            key=lambda x: (x["conditional_probability"], x["frequency"])
        )

    # Calculate trigram statistics
    trigram_results = []
    for (w1, w2, w3), count in trigram_counts.items():
        bg_count = bigram_counts.get((w1, w2), 1)
        prob = count / bg_count if bg_count > 0 else 0.0
        trigram_results.append({
            "phrase": f"{w1} {w2} {w3}",
            "frequency": count,
            "conditional_probability": round(prob, 4),
            "context": f"{w1} {w2}",
            "target": w3
        })

    sorted_trigrams = sorted(
        trigram_results,
        key=lambda x: (x["frequency"], x["conditional_probability"]),
        reverse=True
    )
    top_trigrams = sorted_trigrams[:max_top]

    highest_prob_trigram = None
    if trigram_results:
        highest_prob_trigram = max(
            trigram_results,
            key=lambda x: (x["conditional_probability"], x["frequency"])
        )

    explanation = (
        "Conditional probabilities are empirical Maximum Likelihood Estimates (MLE) calculated as: "
        "P(w2|w1) = Count(w1, w2) / Count(w1) and P(w3|w1, w2) = Count(w1, w2, w3) / Count(w1, w2) without smoothing."
    )

    return {
        "mode": mode_label,
        "total_tokens": total_tokens,
        "unique_bigrams_count": unique_bigrams_count,
        "unique_trigrams_count": unique_trigrams_count,
        "highest_prob_bigram": highest_prob_bigram,
        "highest_prob_trigram": highest_prob_trigram,
        "top_bigrams": top_bigrams,
        "top_trigrams": top_trigrams,
        "explanation": explanation
    }
