import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { api, type SiteSettings } from "../api";
import { track, trackPage } from "../analytics";
import { Arrow } from "./ui";
import { Preloader } from "./Preloader";

export function Brand() {
  return <Link to="/" className="v-brand" aria-label="TPRM, home"><b>TPRM</b><small>Third-party risk</small></Link>;
}

export function SiteContext() {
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
      <header className={`v-head${scrolled ? " is-scrolled" : ""}`}>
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
      </header>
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
          <div className="v-foot__base"><span>© {new Date().getFullYear()} {name}. All rights reserved.</span><span>Site by Digital Ninja Technologies</span></div>
        </div>
      </footer>
    </div>
  );
}
