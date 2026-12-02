import logging
from typing import Dict, Any, List, Optional
from youtube_transcript_api import YouTubeTranscriptApi

logger = logging.getLogger(__name__)

PREFERRED_LANGUAGES = [
    'en', 'en-US', 'en-GB', 'en-IN',
    'hi', 'mr', 'bn', 'ta', 'te', 'kn', 'ml', 'gu', 'pa', 'or'
]

def get_transcript_data(video_id: str) -> Dict[str, Any]:
    """
    Retrieve transcript for a YouTube video with multilingual support.
    Supports both manual and auto-generated transcripts across English and Indian regional languages.
    """
    transcript_api = YouTubeTranscriptApi()
    
    # 1. Try listing transcripts first to pick the best available
    try:
        if hasattr(transcript_api, 'list'):
            transcript_list = transcript_api.list(video_id)
        elif hasattr(YouTubeTranscriptApi, 'list_transcripts'):
            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
        else:
            transcript_list = None
            
        if transcript_list:
            # First try finding manually created in preferred languages
            chosen_transcript = None
            try:
                chosen_transcript = transcript_list.find_manually_created_transcript(PREFERRED_LANGUAGES)
            except Exception:
                pass
                
            # If not found, try finding generated transcript in preferred languages
            if not chosen_transcript:
                try:
                    chosen_transcript = transcript_list.find_generated_transcript(PREFERRED_LANGUAGES)
                except Exception:
                    pass
                    
            # Fallback to any available transcript
            if not chosen_transcript:
                for t in transcript_list:
                    chosen_transcript = t
                    break
                    
            if chosen_transcript:
                data = chosen_transcript.fetch()
                # data might be list of dicts or FetchedTranscript object with raw_data/lines
                snippets = []
                if hasattr(data, 'raw_data'):
                    entries = data.raw_data
                elif hasattr(data, 'lines'):
                    entries = data.lines
                elif isinstance(data, list):
                    entries = data
                else:
                    entries = list(data)
                    
                full_text_pieces = []
                for entry in entries:
                    txt = ""
                    if isinstance(entry, dict):
                        txt = entry.get('text', '')
                    elif hasattr(entry, 'text'):
                        txt = getattr(entry, 'text', '')
                    if txt:
                        full_text_pieces.append(txt)
                        
                combined_text = " ".join(full_text_pieces).strip()
                lang_code = getattr(chosen_transcript, 'language_code', 'unknown')
                lang_name = getattr(chosen_transcript, 'language', 'Unknown')
                is_generated = getattr(chosen_transcript, 'is_generated', False)
                
                return {
                    "is_available": bool(combined_text),
                    "full_text": combined_text,
                    "language_code": lang_code,
                    "language_name": lang_name,
                    "is_generated": is_generated,
                    "segment_count": len(full_text_pieces),
                    "error_message": None
                }
    except Exception as e:
        logger.info(f"Listing transcripts for {video_id} failed: {e}. Trying direct fetch fallback.")

    # 2. Direct fetch fallback
    try:
        if hasattr(transcript_api, 'fetch'):
            data = transcript_api.fetch(video_id, languages=PREFERRED_LANGUAGES)
        elif hasattr(YouTubeTranscriptApi, 'get_transcript'):
            data = YouTubeTranscriptApi.get_transcript(video_id, languages=PREFERRED_LANGUAGES)
        else:
            data = None
            
        if data:
            snippets = []
            entries = data.raw_data if hasattr(data, 'raw_data') else (data.lines if hasattr(data, 'lines') else (data if isinstance(data, list) else list(data)))
            for entry in entries:
                txt = entry.get('text', '') if isinstance(entry, dict) else getattr(entry, 'text', '')
                if txt:
                    snippets.append(txt)
            combined_text = " ".join(snippets).strip()
            return {
                "is_available": bool(combined_text),
                "full_text": combined_text,
                "language_code": "en",
                "language_name": "English / Auto",
                "is_generated": True,
                "segment_count": len(snippets),
                "error_message": None
            }
    except Exception as e:
        err_msg = str(e)
        logger.warning(f"Could not retrieve transcript for {video_id}: {err_msg}")
        return {
            "is_available": False,
            "full_text": "",
            "language_code": "N/A",
            "language_name": "Unavailable",
            "is_generated": False,
            "segment_count": 0,
            "error_message": "Transcript is disabled, unavailable, or not generated for this video."
        }

    return {
        "is_available": False,
        "full_text": "",
        "language_code": "N/A",
        "language_name": "Unavailable",
        "is_generated": False,
        "segment_count": 0,
        "error_message": "Transcript could not be retrieved."
    }
