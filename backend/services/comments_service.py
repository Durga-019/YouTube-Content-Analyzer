import logging
import requests
from typing import Dict, Any, List
from backend.config import settings

logger = logging.getLogger(__name__)

def fetch_youtube_comments(video_id: str, max_results: int = 50) -> Dict[str, Any]:
    """
    Fetch public comments for a YouTube video using YouTube Data API v3.
    If API key is not configured or fails, returns informative message and api_available=False.
    Handles disabled comments, quota limits, and invalid API keys gracefully.
    """
    api_key = settings.YOUTUBE_API_KEY
    if not api_key:
        return {
            "api_available": False,
            "total_fetched": 0,
            "comments": [],
            "notice": "YouTube Data API key is not configured in .env (YOUTUBE_API_KEY). Public comment analysis requires an API key."
        }

    url = "https://www.googleapis.com/youtube/v3/commentThreads"
    params = {
        "part": "snippet",
        "videoId": video_id,
        "maxResults": min(max_results, 100),
        "order": "relevance",
        "textFormat": "plainText",
        "key": api_key
    }

    try:
        response = requests.get(url, params=params, timeout=10)
        if response.status_code == 200:
            data = response.json()
            items = data.get("items", [])
            extracted_comments: List[Dict[str, Any]] = []

            for item in items:
                top_comment = item.get("snippet", {}).get("topLevelComment", {}).get("snippet", {})
                author = top_comment.get("authorDisplayName", "Anonymous")
                text = top_comment.get("textDisplay", "") or top_comment.get("textOriginal", "")
                likes = top_comment.get("likeCount", 0)
                pub_date = top_comment.get("publishedAt", "")
                
                if text.strip():
                    extracted_comments.append({
                        "author": author,
                        "text": text.strip(),
                        "like_count": likes,
                        "published_at": pub_date
                    })

            notice_msg = None
            if len(extracted_comments) == 0:
                notice_msg = "No public comments found on this video."

            return {
                "api_available": True,
                "total_fetched": len(extracted_comments),
                "comments": extracted_comments,
                "notice": notice_msg
            }
        else:
            try:
                err_json = response.json()
                error_obj = err_json.get("error", {})
                errors_list = error_obj.get("errors", [])
                err_reason = errors_list[0].get("reason", "") if errors_list else ""
                err_message = error_obj.get("message", response.text)
            except Exception:
                err_reason = ""
                err_message = response.text

            if err_reason == "commentsDisabled" or "disabled comments" in err_message.lower():
                user_msg = "Comments are disabled for this video by the creator."
            elif err_reason in ("quotaExceeded", "dailyLimitExceeded"):
                user_msg = "YouTube Data API quota exceeded. Please check your Google Cloud quota limits."
            elif err_reason in ("keyInvalid", "badRequest") and response.status_code == 400:
                user_msg = "Invalid YouTube Data API key. Please check the YOUTUBE_API_KEY configured in .env."
            elif response.status_code == 403:
                user_msg = f"YouTube Data API access restricted (403): {err_message}"
            else:
                user_msg = f"YouTube Data API error ({response.status_code}): {err_message}"

            logger.warning(f"YouTube Data API notice for video {video_id}: {user_msg}")
            return {
                "api_available": False,
                "total_fetched": 0,
                "comments": [],
                "notice": user_msg
            }
    except Exception as e:
        logger.warning(f"Failed to fetch comments via YouTube Data API: {e}")
        return {
            "api_available": False,
            "total_fetched": 0,
            "comments": [],
            "notice": f"Network or connection error fetching comments: {str(e)}"
        }

