import { useEffect, useState } from "react";

export const money = (n: number, currency = "USD") =>
  new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(n);

export const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

// Allow-list sanitiser for rich-text bodies (blog posts, sample chapters). Keeps the formatting the
// Word-style editor produces (alignment, colours, sizes, tables) and strips everything else, incl. pasted Word junk.
const ALLOWED = new Set(["P","H2","H3","H4","UL","OL","LI","A","STRONG","B","EM","I","U","S","STRIKE","DEL","MARK","SPAN","SUB","SUP","BLOCKQUOTE","BR","HR","IMG","FIGURE","FIGCAPTION","TABLE","THEAD","TBODY","TR","TD","TH","PRE","CODE"]);
const COLOR = /^(#[0-9a-f]{3,8}|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[\d.]+\s*)?\)|[a-z]{3,20})$/i;
const STYLE_OK: Record<string, RegExp> = {
  "text-align": /^(left|right|center|justify)$/i,
  "color": COLOR, "background-color": COLOR,
  "font-size": /^\d+(\.\d+)?(px|pt|em|rem|%)$/i,
  "font-family": /^[\w\s,'"-]+$/,
  "font-weight": /^(bold|normal|[1-9]00)$/i,
  "font-style": /^(italic|normal)$/i,
  "text-decoration": /^(underline|line-through|none|\s)+$/i,
  "text-decoration-line": /^(underline|line-through|none|\s)+$/i,
  "margin-left": /^\d+(\.\d+)?px$/i,
  "padding-left": /^\d+(\.\d+)?px$/i,
};
function cleanStyle(v: string): string {
  return v.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
    const i = d.indexOf(":"); if (i < 0) return "";
    const k = d.slice(0, i).trim().toLowerCase(), val = d.slice(i + 1).trim();
    return STYLE_OK[k]?.test(val) && !/url\(|expression|javascript/i.test(val) ? `${k}: ${val}` : "";
  }).filter(Boolean).join("; ");
}
export function sanitize(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,head,iframe,object,embed,form").forEach((n) => n.remove());
  const walk = (node: Element) => {
    [...node.children].forEach((el) => {
      let cur = el;
      if (cur.tagName === "DIV" || cur.tagName === "H1" || cur.tagName === "H5" || cur.tagName === "H6") {
        const t = doc.createElement(cur.tagName === "DIV" ? "p" : cur.tagName === "H1" ? "h2" : "h4");
        t.innerHTML = cur.innerHTML; [...cur.attributes].forEach((a) => t.setAttribute(a.name, a.value)); cur.replaceWith(t); cur = t;
      }
      if (!ALLOWED.has(cur.tagName)) { cur.replaceWith(...cur.childNodes); return walk(node); }
      [...cur.attributes].forEach((a) => {
        const tag = cur.tagName;
        const keep = (tag === "A" && a.name === "href") || (tag === "IMG" && ["src", "alt", "width"].includes(a.name)) || (["TD", "TH"].includes(tag) && ["colspan", "rowspan"].includes(a.name)) || a.name === "style";
        if (!keep || /^\s*javascript:/i.test(a.value)) return cur.removeAttribute(a.name);
        if (a.name === "style") { const c = cleanStyle(a.value); c ? cur.setAttribute("style", c) : cur.removeAttribute("style"); }
      });
      if (cur.tagName === "A") { cur.setAttribute("rel", "noopener noreferrer"); cur.setAttribute("target", "_blank"); }
      walk(cur);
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
