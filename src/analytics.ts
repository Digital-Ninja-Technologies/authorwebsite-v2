// Analytics hooks. Wire to the client's analytics account (GA4 shown); no-ops when unset.
declare global { interface Window { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void } }

export function initAnalytics() {
  const id = import.meta.env.VITE_GA_ID;
  if (!id) return;
  const s = document.createElement("script");
  s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer!.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id, { send_page_view: false });
}

export function trackPage(path: string) { window.gtag?.("event", "page_view", { page_path: path }); }

export type TrackedEvent =
  | "enquiry_submitted" | "begin_checkout" | "purchase" | "podcast_play" | "consulting_cta_click" | "sample_view";

export function track(event: TrackedEvent, params: Record<string, unknown> = {}) {
  window.gtag?.("event", event, params);
  if (import.meta.env.DEV) console.debug("[analytics]", event, params);
}
