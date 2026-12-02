import logging
from typing import Dict, Any, List, Optional, Tuple
from collections import Counter

from backend.models.schemas import AnalyzeRequest
from backend.services.youtube_service import extract_video_id, extract_video_metadata, is_valid_youtube_url
from backend.services.transcript_service import get_transcript_data
from backend.services.comments_service import fetch_youtube_comments
from backend.services.preprocessing_service import (
    clean_and_normalize_text,
    tokenize_text,
    is_valid_word,
    separate_languages,
    filter_english_stopwords,
    identify_script,
    REGIONAL_SCRIPTS
)
from backend.services.stemming_service import stem_english_words, stem_regional_words
from backend.services.lemmatization_service import (
    lemmatize_english_tokens_with_pos,
    lemmatize_english_words,
    lemmatize_regional_words
)
from backend.services.morphology_service import analyze_morphology
from backend.services.ngram_service import compute_ngram_model
from backend.services.summarization_service import generate_extractive_summary
from backend.services.keyword_service import extract_keywords
from backend.services.ner_service import extract_named_entities
from backend.services.classification_service import classify_video_category
from backend.services.sentiment_service import analyze_comments_sentiment
from backend.services.spam_service import detect_spam_comments
from backend.services.tagging_service import generate_automatic_tags
from backend.database.db import save_analysis_record

logger = logging.getLogger(__name__)

def process_text_source(source_name: str, raw_text: str, ngram_mode: str = "valid_words") -> Tuple[Dict[str, Any], Dict[str, Any]]:
    """
    Process a single text source (Title, Description, Transcript, or Comments) through
    the complete NLP pipeline.
    Returns (preprocessing_dict, ngram_dict).
    """
    if not raw_text or not raw_text.strip():
        empty_prep = {
            "source_name": source_name,
            "original_text": "",
            "cleaned_text": "",
            "token_count": 0,
            "valid_word_count": 0,
            "english_word_count": 0,
            "regional_word_count": 0,
            "tokens": [],
            "valid_words": [],
            "english_words": [],
            "regional_words": [],
            "stopword_filtered_english": [],
            "stemmed_english": [],
            "lemmatized_english": [],
            "stemmed_regional": [],
            "lemmatized_regional": [],
            "morphological_analysis": [],
            "stem_lemma_table": []
        }
        empty_ngram = compute_ngram_model([], mode_label=ngram_mode)
        empty_ngram["source_name"] = source_name
        return empty_prep, empty_ngram

    # 1. Cleaning and Normalization
    cleaned = clean_and_normalize_text(raw_text)

    # 2. Tokenization & Validation
    tokens = tokenize_text(cleaned)
    valid_words = [t for t in tokens if is_valid_word(t)]

    # 3. Separate English & Regional Words
    english_words, regional_words = separate_languages(valid_words)

    # 4. Stopword filtering (strictly English stopwords on English words)
    stopword_filtered_en = filter_english_stopwords(english_words[:2000])

    # 5. Stemming (cap array preview to 2000 for fast response)
    stemmed_en = stem_english_words(english_words[:2000])
    stemmed_reg = stem_regional_words(regional_words[:2000])

    # 6. Lemmatization
    lemmatized_en = lemmatize_english_words(english_words[:2000])
    lemmatized_reg = lemmatize_regional_words(regional_words[:2000])

    # 7. Morphological breakdown
    morphology = analyze_morphology(valid_words[:150])

    # 8. Comparison Table (English + Regional)
    comparison_table = []
    
    # English comparisons with POS
    en_pos_triplets = lemmatize_english_tokens_with_pos(english_words[:60])
    for orig, pos_tag, lemma in en_pos_triplets:
        stem = stem_english_words([orig])[0]
        comparison_table.append({
            "original": orig,
            "stem": stem,
            "lemma": lemma,
            "pos": pos_tag,
            "language": "English"
        })

    # Regional comparisons
    for reg_word in regional_words[:40]:
        reg_stem = stem_regional_words([reg_word])[0]
        reg_lemma = lemmatize_regional_words([reg_word])[0]
        comparison_table.append({
            "original": reg_word,
            "stem": reg_stem,
            "lemma": reg_lemma,
            "pos": "Regional Token",
            "language": identify_script(reg_word)
        })

    prep_result = {
        "source_name": source_name,
        "original_text": raw_text,
        "cleaned_text": cleaned,
        "token_count": len(tokens),
        "valid_word_count": len(valid_words),
        "english_word_count": len(english_words),
        "regional_word_count": len(regional_words),
        "tokens": tokens[:2000],  # Limit response payload size for massive transcripts
        "valid_words": valid_words[:2000],
        "english_words": english_words[:2000],
        "regional_words": regional_words[:2000],
        "stopword_filtered_english": stopword_filtered_en[:2000],
        "stemmed_english": stemmed_en[:2000],
        "lemmatized_english": lemmatized_en[:2000],
        "stemmed_regional": stemmed_reg[:2000],
        "lemmatized_regional": lemmatized_reg[:2000],
        "morphological_analysis": morphology,
        "stem_lemma_table": comparison_table
    }

    # 9. N-gram Model
    ngram_tokens = stopword_filtered_en if ngram_mode == "preprocessed_english" else valid_words
    ngram_result = compute_ngram_model(ngram_tokens, max_top=20, mode_label=ngram_mode)
    ngram_result["source_name"] = source_name

    return prep_result, ngram_result


def run_full_analysis_pipeline(request: AnalyzeRequest) -> Dict[str, Any]:
    """
    Execute the entire YouTube Content Analyzer pipeline for the given video URL.
    """
    video_id = extract_video_id(request.url)
    if not video_id:
        raise ValueError(f"Invalid YouTube URL or video ID: '{request.url}'. Please provide a valid YouTube link.")

    warnings: List[str] = []

    # 1. Video Metadata
    metadata = extract_video_metadata(request.url, video_id)
    title = metadata.get("title", "")
    description = metadata.get("description", "")

    # 2. Transcript
    transcript_info = get_transcript_data(video_id)
    transcript_text = transcript_info.get("full_text", "")
    has_transcript = transcript_info.get("is_available", False)
    if not has_transcript:
        warnings.append(transcript_info.get("error_message") or "Subtitles/transcript are unavailable for this video. Analysis is based on title and description.")

    # 3. Comments
    comments_result = {"api_available": False, "comments": [], "total_fetched": 0, "notice": "Comment fetching disabled."}
    if request.fetch_comments:
        comments_result = fetch_youtube_comments(video_id, max_results=request.max_comments)
        if not comments_result.get("api_available"):
            if comments_result.get("notice"):
                warnings.append(comments_result["notice"])

    # 4. Process each text source
    text_explorer: Dict[str, Any] = {}
    ngram_analysis: Dict[str, Any] = {}

    # Title
    t_prep, t_ngram = process_text_source("Video Title", title, request.ngram_mode)
    text_explorer["title"] = t_prep
    ngram_analysis["title"] = t_ngram

    # Description
    d_prep, d_ngram = process_text_source("Video Description", description, request.ngram_mode)
    text_explorer["description"] = d_prep
    ngram_analysis["description"] = d_ngram

    # Transcript
    tr_prep, tr_ngram = process_text_source("Transcript", transcript_text, request.ngram_mode)
    text_explorer["transcript"] = tr_prep
    ngram_analysis["transcript"] = tr_ngram

    # Comments text combined
    raw_comments_list = comments_result.get("comments", [])
    combined_comments_text = " \n ".join(c.get("text", "") for c in raw_comments_list)
    c_prep, c_ngram = process_text_source("Audience Comments", combined_comments_text, request.ngram_mode)
    text_explorer["comments"] = c_prep
    ngram_analysis["comments"] = c_ngram

    # 5. Language Detection Summary
    total_valid = t_prep["valid_word_count"] + d_prep["valid_word_count"] + tr_prep["valid_word_count"] + c_prep["valid_word_count"]
    total_en = t_prep["english_word_count"] + d_prep["english_word_count"] + tr_prep["english_word_count"] + c_prep["english_word_count"]
    total_reg = t_prep["regional_word_count"] + d_prep["regional_word_count"] + tr_prep["regional_word_count"] + c_prep["regional_word_count"]

    detected_langs = []
    if total_en > 0:
        detected_langs.append("English")
    if total_reg > 0:
        # Identify specific regional scripts present
        all_reg_tokens = t_prep["regional_words"] + d_prep["regional_words"] + tr_prep["regional_words"] + c_prep["regional_words"]
        script_counts = Counter(identify_script(w) for w in all_reg_tokens)
        for s_name, _ in script_counts.most_common(3):
            if s_name != "Other" and s_name not in detected_langs:
                detected_langs.append(s_name)

    if not detected_langs:
        detected_langs = ["English / Unspecified"]

    metadata["detected_languages"] = detected_langs

    # 6. Summarization (Prefers transcript, falls back to description + title)
    summary_source = transcript_text if has_transcript and len(transcript_text.strip()) > 60 else f"{title}\n\n{description}"
    summary = generate_extractive_summary(summary_source, title=title, summary_ratio=request.summary_ratio)

    # 7. Keyword Extraction
    keyword_source = f"{title} {description} {transcript_text}"
    keywords = extract_keywords(keyword_source, top_n=request.max_keywords, title=title)

    # 8. Named Entity Recognition
    ner_source = f"{title}. {description}. {transcript_text[:10000]}"
    entities = extract_named_entities(ner_source, max_items=25)

    # 9. Video Category Classification
    category_classification = classify_video_category(
        title=title,
        description=description,
        transcript=transcript_text,
        channel=metadata.get("channel", "")
    )

    # 10. Comment Sentiment & Spam Analysis
    sentiment_overview = analyze_comments_sentiment(raw_comments_list, notice=comments_result.get("notice"))
    spam_overview = detect_spam_comments(sentiment_overview.get("comments", []))

    # 11. Automatic Tag Generation
    generated_tags = generate_automatic_tags(
        keywords=keywords,
        entities=entities,
        category=category_classification.get("predicted_category", ""),
        title=title
    )

    # 12. Overall KPIs
    # Unique bigrams across primary text sources
    primary_ngram = tr_ngram if has_transcript else d_ngram
    kpis = {
        "total_valid_words": total_valid,
        "english_words_count": total_en,
        "regional_words_count": total_reg,
        "transcript_words_count": tr_prep["valid_word_count"],
        "comments_analyzed_count": len(raw_comments_list),
        "unique_bigrams_count": primary_ngram.get("unique_bigrams_count", 0),
        "unique_trigrams_count": primary_ngram.get("unique_trigrams_count", 0),
        "primary_language": detected_langs[0] if detected_langs else "English",
        "transcript_available": has_transcript,
        "comments_available": comments_result.get("api_available", False)
    }

    # 13. Persist Analysis Record in SQLite
    sentiment_summary_str = f"Pos: {sentiment_overview.get('positive_percentage', 0)}%, Neu: {sentiment_overview.get('neutral_percentage', 0)}%, Neg: {sentiment_overview.get('negative_percentage', 0)}%"
    record_id = save_analysis_record(
        video_id=video_id,
        video_url=metadata.get("video_url", request.url),
        video_title=title,
        channel_title=metadata.get("channel", ""),
        thumbnail_url=metadata.get("thumbnail_url", ""),
        duration=metadata.get("duration_formatted", "N/A"),
        languages=", ".join(detected_langs),
        word_count=total_valid,
        has_transcript=has_transcript,
        has_comments=comments_result.get("api_available", False),
        category=category_classification.get("predicted_category", "General"),
        sentiment_summary=sentiment_summary_str,
        summary_preview=summary.get("short_summary", "")[:250],
        full_data=None  # We keep DB lean and performant
    )

    return {
        "id": record_id,
        "metadata": metadata,
        "kpis": kpis,
        "text_explorer": text_explorer,
        "ngram_analysis": ngram_analysis,
        "summary": summary,
        "keywords": keywords,
        "entities": entities,
        "category": category_classification,
        "sentiment": sentiment_overview,
        "spam": spam_overview,
        "generated_tags": generated_tags,
        "status": "completed",
        "warnings": warnings
    }
