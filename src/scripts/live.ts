/** Live facts about this visit and about my services. Nothing here is hardcoded or stored. */

export interface Service {
  name: string;
  status: 'up' | 'down' | 'degraded';
  uptimeMonth: string;
  uptimeYear: string;
  timeWeek: number;
}

const SUMMARY = 'https://raw.githubusercontent.com/speedrapide10/upptime/HEAD/history/summary.json';

let services: Promise<Service[]> | undefined;
export function getServices(): Promise<Service[]> {
  services ??= fetch(SUMMARY, { signal: AbortSignal.timeout(8000) }).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });
  // Let a later call retry after a failure.
  services.catch(() => { services = undefined; });
  return services;
}

export interface Trace { colo: string; http: string; tls: string }

/** Cloudflare answers this path on every site it serves. It also returns the visitor's IP, which is dropped here. */
export async function getTrace(): Promise<Trace | null> {
  try {
    const r = await fetch('/cdn-cgi/trace', { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return null;
    const kv = Object.fromEntries((await r.text()).trim().split('\n').map((l) => l.split('=', 2)));
    return kv.colo && kv.http ? { colo: kv.colo, http: kv.http, tls: kv.tls ?? '' } : null;
  } catch {
    return null;
  }
}

export function loadTimes() {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const bytes = [nav, ...(performance.getEntriesByType('resource') as PerformanceResourceTiming[])]
    .reduce((sum, e) => sum + (e?.transferSize ?? 0), 0);
  return {
    firstByte: nav ? Math.round(nav.responseStart - nav.startTime) : 0,
    ready: nav ? Math.round(nav.domContentLoadedEventEnd - nav.startTime) : 0,
    kilobytes: Math.round(bytes / 1000),
  };
}
