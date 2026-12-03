import type { SearchEngine, SearchEngineId } from '../types';
import { useCallback, useEffect, useState } from 'react';

// ---------------------------------------------------------------------------
// Self-hosted SearXNG configuration
// ---------------------------------------------------------------------------
// All browser searches must route through the self-hosted SearXNG instance.
// There is no direct search-engine fallback: if VITE_SEARXNG_URL is not set,
// search throws a clear error instead of leaking traffic to a third party.
const SEARXNG_URL = (import.meta.env.VITE_SEARXNG_URL ?? 'https://waypoint-search-production.up.railway.app').replace(/\/+$/, '');

export function getSearxngUrl(): string {
  return SEARXNG_URL;
}

export function isSearxngConfigured(): boolean {
  return Boolean(SEARXNG_URL);
}

/** SearXNG engine names (may differ from our internal SearchEngineId). */
type SearxngEngine = string;

/** Build a SearXNG search URL for the given query and engine. */
export function searxngSearchUrl(
  q: string,
  engine?: SearxngEngine,
): string {
  if (!SEARXNG_URL) {
    throw new Error(
      'SearXNG is not configured. Set VITE_SEARXNG_URL to your self-hosted instance (e.g. http://localhost:8080).',
    );
  }
  const engineParam = engine ? `&engines=${engine}` : '';
  return `${SEARXNG_URL}/search?q=${encodeURIComponent(q)}&format=html${engineParam}`;
}

/** Build the SearXNG home page URL. */
export function searxngHomeUrl(): string {
  if (!SEARXNG_URL) {
    throw new Error(
      'SearXNG is not configured. Set VITE_SEARXNG_URL to your self-hosted instance.',
    );
  }
  return `${SEARXNG_URL}/search?q=home&format=html`;
}

/** Check whether the configured SearXNG instance is reachable. */
export interface SearxngHealth {
  ok: boolean;
  status?: number;
  error?: string;
  checkedAt: number;
}

export async function checkSearxngHealth(timeoutMs = 5000): Promise<SearxngHealth> {
  if (!SEARXNG_URL) {
    return { ok: false, error: 'SearXNG URL not configured', checkedAt: Date.now() };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('/api/searxng/health', {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    const data = await res.json() as { ok?: boolean; status?: number; error?: string };
    return { ok: data.ok === true, status: data.status, error: data.error, checkedAt: Date.now() };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: false, error: 'SearXNG request timed out', checkedAt: Date.now() };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      checkedAt: Date.now(),
    };
  } finally {
    clearTimeout(timer);
  }
}

/** All search engines route through self-hosted SearXNG. */
export const SEARCH_ENGINES: SearchEngine[] = [
  {
    id: 'ddg',
    label: 'DuckDuckGo (via SearXNG)',
    url: (q: string) => searxngSearchUrl(q, 'duckduckgo'),
  },
  {
    id: 'google',
    label: 'Google (via SearXNG)',
    url: (q: string) => searxngSearchUrl(q, 'google'),
  },
  {
    id: 'bing',
    label: 'Bing (via SearXNG)',
    url: (q: string) => searxngSearchUrl(q, 'bing'),
  },
];

export const DEFAULT_SEARCH_ENGINE: SearchEngineId = 'ddg';

// ---------------------------------------------------------------------------
// Dynamic engine discovery from SearXNG
// ---------------------------------------------------------------------------

export interface SearxngEngineInfo {
  name: string;
  engine: string;
  shortcut?: string;
  disabled?: boolean;
}

export async function fetchSearxngEngines(timeoutMs = 5000): Promise<SearxngEngineInfo[]> {
  if (!SEARXNG_URL) {
    return [];
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('/api/searxng/engines', {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!data || typeof data !== 'object') return [];
    // SearXNG /engines returns an object keyed by engine name
    const engines: SearxngEngineInfo[] = [];
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      const eng = value as Record<string, unknown>;
      if (eng && typeof eng === 'object' && !eng['disabled']) {
        engines.push({
          name: String(eng['name'] ?? key),
          engine: String(eng['engine'] ?? key),
          shortcut: typeof eng['shortcut'] === 'string' ? eng['shortcut'] : undefined,
        });
      }
    }
    return engines;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// React hook for SearXNG health monitoring
// ---------------------------------------------------------------------------

const HEALTH_CHECK_INTERVAL_MS = 60 * 1000; // re-check every minute

export function useSearxngHealth(enabled = true): SearxngHealth & {
  checkNow: () => Promise<void>;
} {
  const [health, setHealth] = useState<SearxngHealth>({
    ok: false,
    checkedAt: 0,
  });

  const checkNow = useCallback(async () => {
    if (!isSearxngConfigured()) {
      setHealth({ ok: false, error: 'SearXNG not configured', checkedAt: Date.now() });
      return;
    }
    const result = await checkSearxngHealth();
    setHealth(result);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    checkNow();
    const timer = setInterval(checkNow, HEALTH_CHECK_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [enabled, checkNow]);

  return { ...health, checkNow };
}

// ---------------------------------------------------------------------------
// React hook for dynamic search engine discovery
// ---------------------------------------------------------------------------

export function useSearxngEngines(): {
  engines: SearxngEngineInfo[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
} {
  const [engines, setEngines] = useState<SearxngEngineInfo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isSearxngConfigured()) {
      setLoading(false);
      setError('SearXNG not configured');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const fetched = await fetchSearxngEngines();
      if (fetched.length > 0) {
        setEngines(fetched);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { engines, loading, error, reload: load };
}
