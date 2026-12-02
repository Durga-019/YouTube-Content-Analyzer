import sqlite3
import json
import os
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone

DB_FILE = os.path.join(os.path.dirname(__file__), "..", "..", "youtube_analyzer.db")

def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS analysis_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            video_id TEXT NOT NULL,
            video_url TEXT NOT NULL,
            video_title TEXT,
            channel_title TEXT,
            thumbnail_url TEXT,
            duration TEXT,
            languages TEXT,
            word_count INTEGER DEFAULT 0,
            has_transcript INTEGER DEFAULT 0,
            has_comments INTEGER DEFAULT 0,
            category TEXT,
            sentiment_summary TEXT,
            status TEXT DEFAULT 'completed',
            summary_preview TEXT,
            analysis_data TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

def save_analysis_record(
    video_id: str,
    video_url: str,
    video_title: str,
    channel_title: str,
    thumbnail_url: str,
    duration: str,
    languages: str,
    word_count: int,
    has_transcript: bool,
    has_comments: bool,
    category: str,
    sentiment_summary: str,
    summary_preview: str,
    full_data: Optional[Dict[str, Any]] = None
) -> int:
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Minimize stored full_data to avoid giant transcripts in DB unless needed
    compact_data = None
    if full_data:
        try:
            compact_data = json.dumps(full_data)
        except Exception:
            compact_data = None
            
    cursor.execute("""
        INSERT INTO analysis_history (
            video_id, video_url, video_title, channel_title, thumbnail_url,
            duration, languages, word_count, has_transcript, has_comments,
            category, sentiment_summary, summary_preview, analysis_data, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        video_id,
        video_url,
        video_title,
        channel_title,
        thumbnail_url,
        duration,
        languages,
        word_count,
        1 if has_transcript else 0,
        1 if has_comments else 0,
        category,
        sentiment_summary,
        summary_preview,
        compact_data,
        datetime.now(timezone.utc).isoformat()
    ))
    record_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return record_id or 0

def get_history_records(limit: int = 50) -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, video_id, video_url, video_title, channel_title, thumbnail_url,
               duration, languages, word_count, has_transcript, has_comments,
               category, sentiment_summary, status, summary_preview, created_at
        FROM analysis_history
        ORDER BY id DESC
        LIMIT ?
    """, (limit,))
    rows = cursor.fetchall()
    results = [dict(row) for row in rows]
    conn.close()
    return results

def get_history_record_by_id(record_id: int) -> Optional[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM analysis_history WHERE id = ?
    """, (record_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        d = dict(row)
        if d.get("analysis_data"):
            try:
                d["analysis_data"] = json.loads(d["analysis_data"])
            except Exception:
                pass
        return d
    return None

def delete_history_record(record_id: int) -> bool:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM analysis_history WHERE id = ?", (record_id,))
    affected = cursor.rowcount
    conn.commit()
    conn.close()
    return affected > 0
