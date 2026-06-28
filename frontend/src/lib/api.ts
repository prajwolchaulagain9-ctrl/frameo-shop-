const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function apiUrl(path: string) {
  return `${API_BASE}${path}`;
}

export function authHeaders(token: string | null): Record<string, string> {
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}
