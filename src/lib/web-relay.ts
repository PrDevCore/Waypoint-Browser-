/** Build a same-origin URL for authenticated web relay requests. */
export function webRelayUrl(targetUrl: string): string {
  const url = new URL('/api/proxy', window.location.origin);
  url.searchParams.set('url', targetUrl);
  return url.toString();
}
