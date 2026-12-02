import pytest
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from backend.main import app
from backend.config import settings
from backend.database.db import init_db, save_analysis_record, get_history_records, delete_history_record
from backend.services.comments_service import fetch_youtube_comments

client = TestClient(app)

def setup_module(module):
    init_db()

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "YouTube Content Analyzer" in data["service"]
    assert "youtube_api_configured" in data
    # Security check: Ensure secret key is NEVER exposed in health endpoint
    assert "youtube_api_key" not in data
    assert "key" not in data

def test_history_endpoints():
    # Save dummy analysis
    rec_id = save_analysis_record(
        video_id="dQw4w9WgXcQ",
        video_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        video_title="Rick Astley - Never Gonna Give You Up",
        channel_title="Rick Astley",
        thumbnail_url="https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        duration="03:33",
        languages="English",
        word_count=350,
        has_transcript=True,
        has_comments=False,
        category="Music & Audio",
        sentiment_summary="Pos: 80%, Neu: 15%, Neg: 5%",
        summary_preview="A classic 80s hit music video."
    )
    assert rec_id > 0

    # Get history list
    list_resp = client.get("/api/history")
    assert list_resp.status_code == 200
    records = list_resp.json()
    assert any(r["video_id"] == "dQw4w9WgXcQ" for r in records)

    # Get single history detail
    detail_resp = client.get(f"/api/history/{rec_id}")
    assert detail_resp.status_code == 200
    detail = detail_resp.json()
    assert detail["video_title"] == "Rick Astley - Never Gonna Give You Up"

    # Delete history record
    del_resp = client.delete(f"/api/history/{rec_id}")
    assert del_resp.status_code == 200

    # Verify deleted
    not_found_resp = client.get(f"/api/history/{rec_id}")
    assert not_found_resp.status_code == 404

def test_analyze_invalid_url():
    response = client.post("/api/analyze", json={"url": "https://not-youtube.com/video"})
    assert response.status_code == 400
    assert "Invalid YouTube URL" in response.json()["detail"]

def test_comments_service_missing_key():
    with patch.object(settings.__class__, 'YOUTUBE_API_KEY', ""):
        res = fetch_youtube_comments("test_video_123")
        assert res["api_available"] is False
        assert "not configured" in res["notice"]

def test_comments_service_disabled_comments():
    mock_resp = MagicMock()
    mock_resp.status_code = 403
    mock_resp.json.return_value = {
        "error": {
            "errors": [{"reason": "commentsDisabled", "message": "The video has disabled comments."}]
        }
    }
    with patch.object(settings.__class__, 'YOUTUBE_API_KEY', "dummy_test_key_12345"):
        with patch('requests.get', return_value=mock_resp):
            res = fetch_youtube_comments("test_video_123")
            assert res["api_available"] is False
            assert "disabled for this video" in res["notice"]

def test_comments_service_quota_exceeded():
    mock_resp = MagicMock()
    mock_resp.status_code = 403
    mock_resp.json.return_value = {
        "error": {
            "errors": [{"reason": "quotaExceeded", "message": "The request cannot be completed because quota exceeded."}]
        }
    }
    with patch.object(settings.__class__, 'YOUTUBE_API_KEY', "dummy_test_key_12345"):
        with patch('requests.get', return_value=mock_resp):
            res = fetch_youtube_comments("test_video_123")
            assert res["api_available"] is False
            assert "quota exceeded" in res["notice"].lower()

