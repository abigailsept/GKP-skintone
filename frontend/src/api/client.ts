import type { AnalysisResult, DashboardStats } from '../types';

/** Backend analyze endpoint (proxied to http://127.0.0.1:8000/api/analyze in dev). */
export const ANALYZE_URL = `${import.meta.env.VITE_API_BASE_URL ?? '/api'}/analyze`;

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

function parseApiError(body: unknown, fallback: string): string {
  if (!body || typeof body !== 'object') return fallback;
  const detail = (body as { detail?: unknown }).detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => (typeof item === 'object' && item && 'msg' in item ? String(item.msg) : String(item)))
      .join(', ');
  }
  return fallback;
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/health`, { method: 'GET' });
    return response.ok;
  } catch {
    return false;
  }
}

export async function analyzeImage(file: File): Promise<AnalysisResult> {
  const formData = new FormData();
  formData.append('file', file);

  let response: Response;
  try {
    response = await fetch(ANALYZE_URL, {
      method: 'POST',
      body: formData,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    throw new Error(
      `Cannot reach the analysis server at http://127.0.0.1:8000/api/analyze (${message}). ` +
        'Ensure the backend is running: uvicorn app.main:app --reload --port 8000'
    );
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(parseApiError(error, `Analysis failed (${response.status})`));
  }

  return response.json() as Promise<AnalysisResult>;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/dashboard/stats`);
  } catch {
    throw new Error('Cannot reach the analysis server at http://127.0.0.1:8000');
  }
  if (!response.ok) throw new Error('Failed to fetch dashboard stats');
  return response.json();
}

export async function downloadPdf(result: AnalysisResult): Promise<Blob> {
  const response = await fetch(`${API_BASE}/export-pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(result),
  });
  if (!response.ok) throw new Error('PDF export failed');
  return response.blob();
}
