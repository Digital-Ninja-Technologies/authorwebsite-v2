import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { api, type SiteSettings } from "../api";
import { track, trackPage } from "../analytics";
import { Arrow } from "./ui";
import { Preloader } from "./Preloader";

export function Brand() {
  return <Link to="/" className="v-brand" aria-label="TPRM, home"><img src="/logo.png" alt="" width="48" height="48" /><b>TPRM</b></Link>;
}

// Nav style switch: open the site with #/?nav=b to try the full-screen menu, ?nav=a to go back. Remembered per browser.
function useNavStyle(): "a" | "b" {
  const [v] = useState<"a" | "b">(() => {
    const m = /[?&]nav=([ab])/.exec(window.location.href);
    try { if (m) localStorage.setItem("v2-nav", m[1]); return (localStorage.getItem("v2-nav") as "a" | "b") || "a"; } catch { return (m?.[1] as "a" | "b") || "a"; }
  });
  return v;
}

function NavTakeover({ links, consulting, site, cta }: { links: [string, string][]; consulting: string; site: SiteSettings | null; cta: () => void }) {
  const [open, setOpen] = useState(false);
  const [hide, setHide] = useState(false);
  const loc = useLocation();
  useEffect(() => { setOpen(false); }, [loc.pathname]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  useEffect(() => {
    let last = window.scrollY;
    const f = () => { const y = window.scrollY; setHide(y > last && y > 160); last = y; };
    window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  const all: [string, string][] = [["/", "Home"], ...links, ["/consulting", consulting]];
  return (
    <header className={`v-nb${hide && !open ? " is-hidden" : ""}${open ? " is-open" : ""}`}>
      <div className="v-nb__bar">
        <Brand />
        <div className="v-nb__r">
          <Link to="/consulting" className="v-nb__cta" onClick={cta}>{consulting}</Link>
          <button className="v-nb__btn" aria-expanded={open} aria-controls="v-nb-panel" onClick={() => setOpen(!open)}>
            <span className="v-nb__lbl"><i>Menu</i><i>Close</i></span>
            <span className="v-nb__ico" aria-hidden="true"><b /><b /></span>
          </button>
        </div>
      </div>
      <div className="v-nb__panel" id="v-nb-panel" role="dialog" aria-label="Menu" aria-hidden={!open}>
        <nav className="v-nb__links">
          {all.map(([to, l], i) => (
            <Link key={to} to={to} tabIndex={open ? 0 : -1} style={{ ["--i" as string]: i }} className={loc.pathname === to ? "active" : ""} onClick={to === "/consulting" ? cta : undefined}>
              <small>{String(i + 1).padStart(2, "0")}</small><span><em>{l}</em></span><Arrow />
            </Link>
          ))}
        </nav>
        <div className="v-nb__side">
          <p className="v-nb__tag">{site?.tagline}</p>
          <ul>{site?.social_links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>{l.label} ↗</a></li>)}</ul>
          <svg className="v-nb__chain" viewBox="0 0 320 60" aria-hidden="true"><path d="M10 40 L90 18 L170 42 L250 16 L310 36" fill="none" stroke="currentColor" strokeWidth="1.2" />{[[10, 40], [90, 18], [170, 42], [250, 16], [310, 36]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 3 ? 6 : 4} fill={i === 3 ? "#FF4A1C" : "currentColor"} />)}</svg>
        </div>
      </div>
    </header>
  );
}

export function SiteContext() {
  const navStyle = useNavStyle();
  const [site, setSite] = useState<SiteSettings | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  useEffect(() => { api.getSite().then(setSite).catch(() => {}); }, []);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); trackPage(loc.pathname); }, [loc.pathname]);
  useEffect(() => { if (site) document.documentElement.dataset.theme = site.theme; }, [site]);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 8); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);

  const name = site?.author_name ?? "Author";
  const consulting = site?.consulting_label ?? "Consulting";
  const cta = () => track("consulting_cta_click", { from: loc.pathname });
  const links: [string, string][] = [["/books", "Books"], ["/podcast", "Podcast"], ["/blog", "Blog"], ["/author", "Author"]];

  return (
    <div className="v2">
      <Preloader />
      <a className="v-skip" href="#main">Skip to content</a>
      {navStyle === "b" && <NavTakeover links={links} consulting={consulting} site={site} cta={cta} />}
      {navStyle === "a" && <header className={`v-head${scrolled ? " is-scrolled" : ""}`}>
        <div className="v-bar">
          <Brand />
          <nav className="v-nav" aria-label="Main">{links.map(([to, l]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "active" : "")}>{l}</NavLink>)}</nav>
          <Link to="/consulting" className="v-btn v-btn--signal v-btn--sm v-head__cta" onClick={cta}>{consulting}</Link>
          <button className="v-burger" aria-expanded={open} aria-controls="v-sheet" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><span /><span /></button>
        </div>
        {open && (
          <div className="v-sheet" id="v-sheet" role="dialog" aria-label="Menu">
            <nav>{[...links, ["/consulting", consulting] as [string, string]].map(([to, l]) => <Link key={to} to={to} onClick={to === "/consulting" ? cta : undefined}>{l}<Arrow /></Link>)}</nav>
            <p className="v-mute">{site?.tagline}</p>
          </div>
        )}
      </header>}
      <main id="main"><Outlet context={{ site }} /></main>
      <footer className="v-foot">
        <div className="v-wrap">
          <div className="v-foot__top">
            <div><p className="v-foot__big">Know who you depend on.</p></div>
            <div><h4>The work</h4><ul><li><Link to="/books">Books</Link></li><li><Link to="/podcast">Podcast</Link></li><li><Link to="/blog">Blog</Link></li></ul></div>
            <div><h4>Connect</h4><ul><li><Link to="/consulting">{consulting}</Link></li><li><Link to="/author">About {name.split(" ")[0]}</Link></li></ul></div>
            <div><h4>Elsewhere</h4><ul>{site?.social_links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}</ul></div>
          </div>
          <div className="v-foot__mark" aria-hidden="true">TPRM</div>
          <div className="v-foot__base"><span>© {new Date().getFullYear()} {name}. All rights reserved.</span><span>Site by Digital Ninja Technologies.</span></div>
        </div>
      </footer>
    </div>
  );
}
