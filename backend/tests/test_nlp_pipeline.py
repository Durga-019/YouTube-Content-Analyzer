import pytest
from backend.services.youtube_service import extract_video_id, is_valid_youtube_url, format_duration
from backend.services.preprocessing_service import (
    clean_and_normalize_text,
    tokenize_text,
    is_valid_word,
    separate_languages,
    filter_english_stopwords,
    identify_script,
    remove_urls,
    remove_emojis,
    remove_emails,
    remove_html_tags
)
from backend.services.stemming_service import stem_english_words, stem_regional_word
from backend.services.lemmatization_service import (
    lemmatize_english_tokens_with_pos,
    lemmatize_english_words,
    lemmatize_regional_word
)
from backend.services.morphology_service import analyze_morphology
from backend.services.ngram_service import compute_ngram_model
from backend.services.summarization_service import generate_extractive_summary
from backend.services.keyword_service import extract_keywords
from backend.services.classification_service import classify_video_category
from backend.services.sentiment_service import analyze_comments_sentiment
from backend.services.spam_service import detect_spam_comments
from backend.services.tagging_service import generate_automatic_tags

def test_youtube_url_extraction():
    urls = [
        ("https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"),
        ("https://youtu.be/dQw4w9WgXcQ", "dQw4w9WgXcQ"),
        ("https://www.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"),
        ("https://www.youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"),
        ("dQw4w9WgXcQ", "dQw4w9WgXcQ")
    ]
    for url, expected in urls:
        assert extract_video_id(url) == expected
        assert is_valid_youtube_url(url) is True

    assert extract_video_id("https://example.com/not_youtube") is None
    assert is_valid_youtube_url("https://example.com/not_youtube") is False
    assert is_valid_youtube_url("") is False

def test_duration_formatting():
    assert format_duration(65) == "01:05"
    assert format_duration(3665) == "01:01:05"
    assert format_duration(0) == "00:00"
    assert format_duration(None) == "N/A"

def test_text_cleaning():
    raw = "<p>Check out https://youtube.com or email me at test@example.com! 😀 Amazing NLP tool!</p>"
    cleaned = clean_and_normalize_text(raw)
    assert "https" not in cleaned
    assert "test@example.com" not in cleaned
    assert "<p>" not in cleaned
    assert "😀" not in cleaned
    assert "Amazing NLP tool!" in cleaned

def test_tokenization_and_word_validation():
    tokens = tokenize_text("Natural Language Processing in हिंदी and मराठी!")
    valid = [t for t in tokens if is_valid_word(t)]
    assert "Natural" in valid
    assert "Processing" in valid
    assert "हिंदी" in valid
    assert "मराठी" in valid
    assert "!" not in valid

def test_multilingual_separation():
    mixed = ["Natural", "Language", "हिंदी", "भाषा", "मराठी", "123", "!"]
    valid = [w for w in mixed if is_valid_word(w)]
    english, regional = separate_languages(valid)
    assert "natural" in english
    assert "language" in english
    assert "हिंदी" in regional
    assert "भाषा" in regional
    assert "मराठी" in regional

def test_english_stopwords_isolation():
    en_words = ["the", "artificial", "intelligence", "is", "transforming", "technology"]
    filtered = filter_english_stopwords(en_words)
    assert "the" not in filtered
    assert "is" not in filtered
    assert "artificial" in filtered
    assert "intelligence" in filtered

def test_english_stemming_and_lemmatization():
    words = ["running", "cats", "better", "studies", "programmed"]
    stemmed = stem_english_words(words)
    assert "run" in stemmed[0]
    assert "cat" in stemmed[1]

    lemmas = lemmatize_english_words(["running", "cats", "better"])
    assert "cat" in lemmas

def test_regional_stemming_and_lemmatization():
    # Hindi suffix stripping
    h_stem, h_suf = stem_regional_word("किताबों")
    assert h_stem == "किताब"
    assert h_suf == "ों"

    # Marathi lemma dictionary
    m_lemma, method = lemmatize_regional_word("पुस्तके")
    assert m_lemma == "पुस्तक"
    assert method == "dictionary_match"

def test_morphology_analysis():
    words = ["learning", "शिक्षकों", "faster"]
    morph = analyze_morphology(words)
    assert len(morph) == 3
    en_item = next(m for m in morph if m["word"] == "learning")
    assert en_item["suffix"] == "ing"
    assert en_item["language"] == "English"

def test_ngram_language_model():
    tokens = ["deep", "learning", "is", "great", "deep", "learning", "models"]
    res = compute_ngram_model(tokens, mode_label="valid_words")
    assert res["total_tokens"] == 7
    assert res["unique_bigrams_count"] >= 1
    
    # "deep learning" occurs twice
    bg = next((b for b in res["top_bigrams"] if b["phrase"] == "deep learning"), None)
    assert bg is not None
    assert bg["frequency"] == 2
    # P(learning | deep) = 2/2 = 1.0
    assert bg["conditional_probability"] == 1.0

def test_extractive_summarization():
    text = (
        "Artificial intelligence is rapidly advancing across various sectors. "
        "Natural language processing helps computers understand human languages like Hindi and English. "
        "Machine learning models are trained on large text corpora. "
        "These models empower modern search engines, translation tools, and intelligent chatbots worldwide."
    )
    summary = generate_extractive_summary(text, title="AI and NLP Advances")
    assert summary["is_available"] is True
    assert len(summary["key_points"]) > 0
    assert summary["compression_ratio_pct"] <= 100.0

def test_keyword_extraction():
    text = "Machine learning algorithms and deep learning models power artificial intelligence applications in natural language processing."
    kws = extract_keywords(text, top_n=5, title="Machine Learning")
    assert len(kws) > 0
    kw_names = [k["keyword"] for k in kws]
    assert any("learning" in k or "machine" in k or "artificial" in k for k in kw_names)

def test_category_classification():
    tech_title = "Building a Full Stack React and FastAPI AI Application"
    res = classify_video_category(tech_title, "In this tutorial we write Python code and React components.")
    assert res["predicted_category"] == "Technology & AI"
    assert res["confidence"] > 0.0

def test_sentiment_and_spam_analysis():
    comments = [
        {"author": "User1", "text": "This video is amazing and very helpful, thanks!", "like_count": 5, "published_at": ""},
        {"author": "User2", "text": "खूप छान आणि उपयुक्त व्हिडिओ, धन्यवाद!", "like_count": 3, "published_at": ""},
        {"author": "Spammer", "text": "FREE CRYPTO GIVEAWAY! Check bio: http://bit.ly/scam now!", "like_count": 0, "published_at": ""}
    ]
    sentiment_res = analyze_comments_sentiment(comments)
    assert sentiment_res["positive_count"] >= 1
    assert sentiment_res["total_comments"] == 3

    spam_res = detect_spam_comments(sentiment_res["comments"])
    assert spam_res["spam_count"] >= 1
    assert any(c["is_spam"] for c in spam_res["flagged_comments"])

def test_tag_generation():
    kws = [{"keyword": "deep learning"}, {"keyword": "nlp"}]
    ents = [{"text": "Python", "label": "PRODUCT"}]
    tags = generate_automatic_tags(kws, ents, "Technology & AI", "Python NLP Guide")
    assert "#TechnologyAI" in tags or any("DeepLearning" in t or "Nlp" in t or "Python" in t for t in tags)
