import { Link, useOutletContext } from "react-router-dom";
import type { SiteSettings } from "../api";
import { Seo } from "../components/Seo";
import { Arrow } from "../site/ui";
import { Split } from "../site/Split";

export default function Author() {
  const { site } = useOutletContext<{ site: SiteSettings | null }>();
  if (!site) return null;
  return (
    <section className="v-wrap v-page">
      <Seo title="Author" description={site.tagline} />
      <nav className="v-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>Author</span></nav>
      <div className="v-au" style={{ marginTop: "2.5rem" }}>
        <div className="v-au__ph">{site.author_photo_url && <img src={site.author_photo_url} alt={`Portrait of ${site.author_name}`} />}</div>
        <div className="v-au__tx">
          <p className="v-tag"><i />The author</p>
          <Split as="h1" className="v-h1" style={{ fontSize: "clamp(3rem,7vw,6rem)" }} text={site.author_name} />
          {site.tagline && <p className="v-lead" style={{ color: "var(--v-signal-d)" }}>{site.tagline}</p>}
          <p className="v-au__bio">{site.author_bio}</p>
          {site.author_experience.length > 0 && (
            <div>
              <p className="v-eye" style={{ marginBottom: "1.2rem" }}>Experience</p>
              <ul className="v-exp">{site.author_experience.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          )}
          <div className="v-row">
            <Link to="/consulting" className="v-btn v-btn--ink v-btn--lg">{site.consulting_label} <Arrow /></Link>
            {site.social_links.map((l) => <a key={l.url} className="v-btn v-btn--ghost v-btn--lg" href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
          </div>
        </div>
      </div>
    </section>
  );
}
