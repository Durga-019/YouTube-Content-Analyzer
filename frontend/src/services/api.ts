import { AnalysisResponse, HistoryItem, AnalyzeOptions } from '../types';

const API_BASE = '/api';

export async function checkBackendHealth(): Promise<{ status: string; service: string; version: string; youtube_api_configured: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Health check failed');
    return await res.json();
  } catch (err) {
    return {
      status: 'offline',
      service: 'YouTube Content Analyzer',
      version: '1.0.0',
      youtube_api_configured: false
    };
  }
}

export async function analyzeYouTubeVideo(url: string, options: AnalyzeOptions): Promise<AnalysisResponse> {
  const payload = {
    url: url.trim(),
    ngram_mode: options.ngram_mode,
    max_keywords: options.max_keywords,
    summary_ratio: options.summary_ratio,
    fetch_comments: options.fetch_comments,
    max_comments: options.max_comments
  };

  const response = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    let errorDetail = 'Failed to analyze YouTube video';
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || errorDetail;
    } catch {
      // fallback text
    }
    throw new Error(errorDetail);
  }

  return await response.json();
}

export async function getAnalysisHistory(): Promise<HistoryItem[]> {
  const res = await fetch(`${API_BASE}/history`);
  if (!res.ok) throw new Error('Failed to fetch history');
  return await res.json();
}

export async function getHistoryDetail(recordId: number): Promise<any> {
  const res = await fetch(`${API_BASE}/history/${recordId}`);
  if (!res.ok) throw new Error('Failed to fetch history detail');
  return await res.json();
}

export async function deleteHistoryItem(recordId: number): Promise<void> {
  const res = await fetch(`${API_BASE}/history/${recordId}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete history item');
}
