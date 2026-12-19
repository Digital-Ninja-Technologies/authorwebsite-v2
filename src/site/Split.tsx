import { createElement, useEffect, useRef, type CSSProperties } from "react";

/** Headline that rises word by word out of a mask. Plays once when it scrolls into view. */
export function Split({ text, as = "h2", className, style, id, delay = 0 }: {
  text?: string | null; as?: "h1" | "h2" | "h3" | "p"; className?: string; style?: CSSProperties; id?: string; delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let io: IntersectionObserver | undefined; let safety = 0;
    const start = () => {
      if (!("IntersectionObserver" in window)) { el.dataset.play = ""; return; }
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.play = ""; io?.disconnect(); } }, { threshold: 0.2 });
      io.observe(el);
      safety = window.setTimeout(() => { el.dataset.play = ""; }, 2500);
    };
    // wait for the pre-loader curtain, if one is showing
    const waiting = document.documentElement.hasAttribute("data-loading");
    if (waiting) window.addEventListener("v:ready", start, { once: true }); else start();
    return () => { window.removeEventListener("v:ready", start); io?.disconnect(); window.clearTimeout(safety); };
  }, []);
  const src = text ?? "";
  let n = 0;
  const lines = src.split(/\\n|\n/).map((line, li) => (
    <span key={li}>
      {li > 0 && <br />}
      {line.split(" ").filter(Boolean).map((w, wi) => (
        <span key={wi} aria-hidden="true">
          <span className="sw"><span className="sw__i" style={{ ["--i" as string]: n++ } as CSSProperties}>{w}</span></span>{" "}
        </span>
      ))}
    </span>
  ));
  return createElement(as, { ref, id, className, "data-split": "", "aria-label": src.replace(/\\n|\n/g, " "), style: { ...style, ["--d" as string]: `${delay}s` } }, lines);
}
