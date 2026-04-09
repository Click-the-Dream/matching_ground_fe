export function apiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!raw) return "http://localhost:8000";
  return raw.replace(/\/+$/, "");
}

export function wsBaseUrl(): string {
  const http = apiBaseUrl();
  if (http.startsWith("https://")) return http.replace("https://", "wss://");
  return http.replace("http://", "ws://");
}
