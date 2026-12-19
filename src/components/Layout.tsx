import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { api, type SiteSettings } from "../api";
import { track, trackPage } from "../analytics";

export function Brand({ footer }: { footer?: boolean }) {
  return (
    <Link to="/" className="brand" aria-label="TPRM, home">
      <span className="brand__txt"><span className="brand__name">TPRM</span><span className="brand__sub">Third-party risk</span></span>
    </Link>
  );
}

export function SiteContext() {
  const [site, setSite] = useState<SiteSettings | null>(null);
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => { api.getSite().then(setSite).catch(() => {}); }, []);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); trackPage(loc.pathname); }, [loc.pathname]);
  useEffect(() => { if (site) document.documentElement.dataset.theme = site.theme; }, [site]);
  const name = site?.author_name ?? "Author";
  const consulting = site?.consulting_label ?? "Consulting";
  const cta = () => track("consulting_cta_click", { from: loc.pathname });

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="container nav">
          <Brand />
          <Link to="/consulting" className="btn small mobile-cta" onClick={cta}>{consulting}</Link>
          <button className="menu-toggle" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
          <nav id="nav-links" className={`nav-links${open ? " open" : ""}`} aria-label="Main">
            <NavLink to="/books">Books</NavLink>
            <NavLink to="/author">Author</NavLink>
            <NavLink to="/podcast">Podcast</NavLink>
            <NavLink to="/blog">Blog</NavLink>
            <NavLink to="/consulting" className="cta" onClick={cta}>{consulting}</NavLink>
          </nav>
        </div>
      </header>
      <main id="main"><Outlet context={{ site }} /></main>
      <footer className="foot dark">
        <div className="container">
          <div className="foot__grid">
            <div>
              <Brand footer />
              <p className="foot__blurb">Books, a podcast and consulting on third-party risk, supplier assurance and security governance, by {name}.</p>
            </div>
            <div><h4>The work</h4><ul><li><Link to="/books">Books</Link></li><li><Link to="/podcast">Podcast</Link></li><li><Link to="/blog">Blog</Link></li></ul></div>
            <div><h4>Connect</h4><ul><li><Link to="/consulting">{consulting}</Link></li><li><Link to="/author">About the author</Link></li></ul></div>
            <div><h4>Elsewhere</h4><ul>{site?.social_links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}</ul></div>
          </div>
          <div className="foot__base"><span>© {new Date().getFullYear()} {name}. All rights reserved.</span><span>Site by Digital Ninja Technologies</span></div>
        </div>
      </footer>
    </>
  );
}
