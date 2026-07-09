/**
 * Cliente server-only da API privada do PostHog (Query API + Heatmaps API).
 * Usa a Personal API Key — NUNCA importar em código client.
 */

const POSTHOG_APP_HOST = "https://us.posthog.com";

export function posthogConfigured(): boolean {
  return !!(
    process.env.POSTHOG_PERSONAL_API_KEY && process.env.POSTHOG_PROJECT_ID
  );
}

export function posthogProjectId(): string {
  return process.env.POSTHOG_PROJECT_ID ?? "";
}

async function posthogFetch(path: string, init?: RequestInit) {
  const res = await fetch(`${POSTHOG_APP_HOST}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.POSTHOG_PERSONAL_API_KEY}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PostHog ${res.status}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

/** Executa uma query HogQL e retorna as linhas (arrays de colunas). */
export async function hogql(query: string): Promise<unknown[][]> {
  const data = await posthogFetch(
    `/api/environments/${posthogProjectId()}/query/`,
    {
      method: "POST",
      body: JSON.stringify({ query: { kind: "HogQLQuery", query } }),
    }
  );
  return data.results ?? [];
}

/** Busca pontos da Heatmaps API (clicks/rageclicks/scrolldepth). */
export async function heatmapData(params: Record<string, string>) {
  const qs = new URLSearchParams(params).toString();
  return posthogFetch(
    `/api/environments/${posthogProjectId()}/heatmaps/?${qs}`
  );
}

/* Cache in-memory com TTL, por instância serverless — mesmo espírito do rate
   limiter de /api/leads. Mantém o polling do painel folgado nos rate limits
   do PostHog (Query API: 2400/h). */
const cache = new Map<string, { at: number; data: unknown }>();

export async function cached<T>(
  key: string,
  ttlMs: number,
  fn: () => Promise<T>
): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.data as T;
  const data = await fn();
  cache.set(key, { at: Date.now(), data });
  return data;
}
