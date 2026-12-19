import { useEffect, useRef, useState } from "react";

const KEY = "v2-pre";
const MIN_MS = 1900;

/** Opening sequence: a chain of nodes draws itself, a counter runs to 100, then the curtain lifts. Once per visit. */
export function Preloader() {
  const [phase, setPhase] = useState<"off" | "on" | "out">(() => (document.documentElement.hasAttribute("data-loading") ? "on" : "off"));
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (phase !== "on") return;
    const t0 = performance.now();
    let loaded = document.readyState === "complete";
    const onLoad = () => { loaded = true; };
    window.addEventListener("load", onLoad);
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / MIN_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      // hold at 92% until the page has really loaded
      const p = loaded ? eased : Math.min(eased, 0.92);
      if (num.current) num.current.textContent = String(Math.round(p * 100)).padStart(2, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (p >= 1) { setPhase("out"); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("load", onLoad); };
  }, [phase]);

  useEffect(() => {
    if (phase !== "out") return;
    try { sessionStorage.setItem(KEY, "1"); } catch { /* private mode */ }
    const a = window.setTimeout(() => { document.documentElement.removeAttribute("data-loading"); window.dispatchEvent(new Event("v:ready")); }, 520);
    const b = window.setTimeout(() => setPhase("off"), 1300);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [phase]);

  if (phase === "off") return null;
  return (
    <div className={`v-pre${phase === "out" ? " is-out" : ""}`} role="status" aria-label="Loading">
      <div className="v-pre__mid">
        <svg className="v-pre__svg" viewBox="0 0 220 90" aria-hidden="true">
          <path className="v-pre__l" pathLength={1} d="M10 70 L70 40 L120 56 L170 22 L210 30" />
          <path className="v-pre__l v-pre__l--s" pathLength={1} d="M120 56 L170 22" />
          <circle className="v-pre__n" cx="10" cy="70" r="5" style={{ ["--k" as string]: 0 }} />
          <circle className="v-pre__n" cx="70" cy="40" r="5" style={{ ["--k" as string]: 1 }} />
          <circle className="v-pre__n v-pre__n--s" cx="120" cy="56" r="6" style={{ ["--k" as string]: 2 }} />
          <circle className="v-pre__n v-pre__n--s" cx="170" cy="22" r="7" style={{ ["--k" as string]: 3 }} />
          <circle className="v-pre__n" cx="210" cy="30" r="4" style={{ ["--k" as string]: 4 }} />
        </svg>
        <div className="v-pre__word" aria-hidden="true">
          {"TPRM".split("").map((c, i) => <span key={i} style={{ ["--i" as string]: i } as React.CSSProperties}>{c}</span>)}
        </div>
        <p className="v-pre__sub">Third-party risk</p>
      </div>
      <div className="v-pre__foot">
        <span className="v-pre__bar"><span ref={bar} /></span>
        <span className="v-pre__count"><span ref={num}>00</span><i>%</i></span>
      </div>
    </div>
  );
}
