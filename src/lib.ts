import { useEffect, useState } from "react";

export const money = (n: number, currency = "USD") =>
  new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(n);

export const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

// Small allow-list sanitiser for rich-text post bodies.
const ALLOWED = new Set(["P","H2","H3","H4","UL","OL","LI","A","STRONG","B","EM","I","BLOCKQUOTE","BR","IMG","FIGURE","FIGCAPTION"]);
export function sanitize(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const walk = (node: Element) => {
    [...node.children].forEach((el) => {
      if (!ALLOWED.has(el.tagName)) {
        el.replaceWith(...el.childNodes);
        return walk(node);
      }
      [...el.attributes].forEach((a) => {
        const keep = (el.tagName === "A" && a.name === "href") || (el.tagName === "IMG" && (a.name === "src" || a.name === "alt"));
        if (!keep || /^\s*javascript:/i.test(a.value)) el.removeAttribute(a.name);
      });
      if (el.tagName === "A") { el.setAttribute("rel", "noopener noreferrer"); el.setAttribute("target", "_blank"); }
      walk(el);
    });
  };
  walk(doc.body);
  return doc.body.innerHTML;
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let live = true;
    setLoading(true);
    fn().then((d) => live && (setData(d), setError(null)))
      .catch((e: Error) => live && setError(e.message))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { data, error, loading, setData };
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

/** Spotify embed URL from an open.spotify.com episode/show/track link, else null. */
export function spotifyEmbed(url: string): string | null {
  const m = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(episode|show|track|playlist)\/([A-Za-z0-9]+)/);
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : null;
}

/** Max books the admin can feature on the home page. */
export const FEATURED_LIMIT = 3;
