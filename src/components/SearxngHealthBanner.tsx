import React, { useCallback } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useSearxngHealth } from '../lib/search';

interface SearxngHealthBannerProps {
  className?: string;
}

export function SearxngHealthBanner({ className }: SearxngHealthBannerProps) {
  const { ok, error, checkedAt, checkNow } = useSearxngHealth();

  if (ok) return null;

  const message = error
    ? error
    : 'SearXNG instance is unreachable. Search will not work until it is back online.';

  const retryAriaLabel = 'Retry SearXNG health check';

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 px-4 py-2 flex items-center justify-between gap-3 bg-amber-50 dark:bg-amber-900/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-sm font-medium ${className ?? ''}`}
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>{message}</span>
      </div>
      <button
        onClick={checkNow}
        aria-label={retryAriaLabel}
        className="flex items-center gap-1 px-2 py-1 rounded bg-amber-100 dark:bg-amber-800/60 text-amber-700 dark:text-amber-100 text-xs hover:bg-amber-200 dark:hover:bg-amber-700 transition-colors"
      >
        <RefreshCw className="w-3 h-3 shrink-0" /> Retry
      </button>
    </div>
  );
}

export function useSearxngHealthStatus() {
  return useSearxngHealth();
}