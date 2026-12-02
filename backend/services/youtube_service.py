import re
import json
import logging
from typing import Optional, Dict, Any
import urllib.request
import urllib.parse
import requests
import yt_dlp
from backend.config import settings

logger = logging.getLogger(__name__)

YOUTUBE_URL_PATTERNS = [
    r'(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/watch\?(?:.*&)?v=([a-zA-Z0-9_-]{11})',
    r'(?:https?:\/\/)?(?:www\.|m\.)?youtu\.be\/([a-zA-Z0-9_-]{11})',
    r'(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]{11})',
    r'(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})',
    r'(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/live\/([a-zA-Z0-9_-]{11})',
    r'(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/v\/([a-zA-Z0-9_-]{11})',
    r'(?:https?:\/\/)?(?:www\.)?youtube\.com\/clip\/([a-zA-Z0-9_-]+)',
]

def extract_video_id(url: str) -> Optional[str]:
    """
    Extract 11-character YouTube video ID from various YouTube URL formats.
    """
    if not url or not isinstance(url, str):
        return None
    url = url.strip()
    for pattern in YOUTUBE_URL_PATTERNS:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
            
    # Direct 11-char ID fallback
    if re.match(r'^[a-zA-Z0-9_-]{11}$', url):
        return url
        
    return None

def is_valid_youtube_url(url: str) -> bool:
    """Validate if given string is a valid YouTube URL or video ID."""
    return extract_video_id(url) is not None

def format_duration(seconds: Optional[int]) -> str:
    if seconds is None or seconds < 0:
        return "N/A"
    m, s = divmod(seconds, 60)
    h, m = divmod(m, 60)
    if h > 0:
        return f"{h:02d}:{m:02d}:{s:02d}"
    return f"{m:02d}:{s:02d}"

def parse_iso8601_duration(duration_str: str) -> Optional[int]:
    """Convert ISO 8601 duration (e.g. PT1H2M10S or PT4M13S) to total seconds."""
    if not duration_str or not duration_str.startswith('PT'):
        return None
    match = re.match(r'PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', duration_str)
    if not match:
        return None
    hours = int(match.group(1) or 0)
    minutes = int(match.group(2) or 0)
    seconds = int(match.group(3) or 0)
    return hours * 3600 + minutes * 60 + seconds

def get_youtube_api_metadata(video_id: str) -> Optional[Dict[str, Any]]:
    """Fetch video metadata using YouTube Data API v3 if API key is configured."""
    api_key = settings.YOUTUBE_API_KEY
    if not api_key:
        return None

    try:
        url = "https://www.googleapis.com/youtube/v3/videos"
        params = {
            "part": "snippet,contentDetails,statistics",
            "id": video_id,
            "key": api_key
        }
        resp = requests.get(url, params=params, timeout=5)
        if resp.status_code == 200:
            data = resp.json()
            items = data.get("items", [])
            if items:
                item = items[0]
                snippet = item.get("snippet", {})
                content_details = item.get("contentDetails", {})
                statistics = item.get("statistics", {})

                duration_iso = content_details.get("duration", "")
                duration_sec = parse_iso8601_duration(duration_iso)

                thumbnails = snippet.get("thumbnails", {})
                thumb_url = (
                    thumbnails.get("maxres", {}).get("url") or
                    thumbnails.get("high", {}).get("url") or
                    thumbnails.get("medium", {}).get("url") or
                    f"https://img.youtube.com/vi/{video_id}/maxresdefault.jpg"
                )

                return {
                    "video_id": video_id,
                    "video_url": f"https://www.youtube.com/watch?v={video_id}",
                    "title": snippet.get("title", f"YouTube Video ({video_id})"),
                    "description": snippet.get("description", ""),
                    "channel": snippet.get("channelTitle", "YouTube Creator"),
                    "duration_seconds": duration_sec,
                    "duration_formatted": format_duration(duration_sec),
                    "publish_date": snippet.get("publishedAt", "N/A")[:10],
                    "view_count": int(statistics["viewCount"]) if "viewCount" in statistics else None,
                    "like_count": int(statistics["likeCount"]) if "likeCount" in statistics else None,
                    "comment_count": int(statistics["commentCount"]) if "commentCount" in statistics else None,
                    "thumbnail_url": thumb_url,
                    "tags": snippet.get("tags", []),
                    "categories": [snippet.get("categoryId", "")]
                }
    except Exception as e:
        logger.warning(f"YouTube Data API metadata fetch failed for {video_id}: {e}")
    return None

def get_oembed_metadata(video_id: str) -> Dict[str, Any]:
    """Fallback metadata using YouTube oEmbed endpoint without API keys."""
    try:
        url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={video_id}&format=json"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=4) as response:
            data = json.loads(response.read().decode('utf-8'))
            return {
                "title": data.get("title", ""),
                "channel": data.get("author_name", ""),
                "thumbnail_url": data.get("thumbnail_url", f"https://img.youtube.com/vi/{video_id}/maxresdefault.jpg")
            }
    except Exception as e:
        logger.warning(f"oEmbed fetch failed for {video_id}: {e}")
        return {}

def extract_video_metadata(url: str, video_id: str) -> Dict[str, Any]:
    """
    Extract video metadata:
    1. First uses YouTube Data API v3 if API key is present (fastest and most reliable).
    2. Falls back to yt-dlp.
    3. Falls back to YouTube oEmbed.
    """
    standard_url = f"https://www.youtube.com/watch?v={video_id}"
    thumbnail = f"https://img.youtube.com/vi/{video_id}/maxresdefault.jpg"
    
    # 1. YouTube Data API v3 check
    api_meta = get_youtube_api_metadata(video_id)
    if api_meta:
        return api_meta

    # 2. yt-dlp fallback
    ydl_opts = {
        'skip_download': True,
        'quiet': True,
        'no_warnings': True,
        'extract_flat': True,
        'socket_timeout': 5,
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(standard_url, download=False)
            if info:
                duration_sec = info.get('duration')
                return {
                    "video_id": video_id,
                    "video_url": standard_url,
                    "title": info.get('title') or f"YouTube Video ({video_id})",
                    "description": info.get('description') or "",
                    "channel": info.get('uploader') or info.get('channel') or "YouTube Creator",
                    "duration_seconds": duration_sec,
                    "duration_formatted": format_duration(duration_sec),
                    "publish_date": info.get('upload_date') or "N/A",
                    "view_count": info.get('view_count'),
                    "like_count": info.get('like_count'),
                    "comment_count": info.get('comment_count'),
                    "thumbnail_url": info.get('thumbnail') or thumbnail,
                    "tags": info.get('tags') or [],
                    "categories": info.get('categories') or []
                }
    except Exception as e:
        logger.warning(f"yt-dlp metadata extraction failed: {e}. Attempting oEmbed fallback.")
        
    # 3. oEmbed fallback
    oembed = get_oembed_metadata(video_id)
    return {
        "video_id": video_id,
        "video_url": standard_url,
        "title": oembed.get("title") or f"YouTube Video ({video_id})",
        "description": "Video description unavailable or restricted.",
        "channel": oembed.get("channel") or "Unknown Channel",
        "duration_seconds": None,
        "duration_formatted": "N/A",
        "publish_date": "N/A",
        "view_count": None,
        "like_count": None,
        "comment_count": None,
        "thumbnail_url": oembed.get("thumbnail_url") or thumbnail,
        "tags": [],
        "categories": []
    }

