import { useMemo, useState } from "react";
import { Link, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { api, type Post, type SiteSettings } from "../api";
import { ErrorBox } from "../components/ui";
import { PostCard, PostMedia, categoryUrl, readTime } from "../site/blog";
import { Seo } from "../components/Seo";
import { fmtDate, sanitize, useAsync } from "../lib";
import { Arrow, Loading } from "../site/ui";
import { Split } from "../site/Split";

const PAGE = 6;

export default function Blog() {
  const { data, loading, error } = useAsync(() => api.getPosts());
  const [sp, setSp] = useSearchParams();
  const cat = sp.get("c") ?? "";
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const posts = data ?? [];
  const cats = useMemo(() => [...new Set(posts.map((p) => p.category).filter(Boolean))], [posts]);
  const filtering = !!cat || q.trim().length > 0;
  const matches = posts.filter((p) => (!cat || p.category === cat) && (!q.trim() || (p.title + " " + p.summary).toLowerCase().includes(q.toLowerCase())));
  const featured = posts.find((p) => p.featured) ?? posts[0];
  const popular = [...posts].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 4);
  const recent = posts.filter((p) => p !== featured);
  const list = filtering ? matches : recent;

  return (
    <section className="v-wrap v-page">
      <Seo title="Blog" description="High-level posts on third-party risk for senior professionals." />
      <nav className="v-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>Blog</span></nav>
      <Split as="h1" className="v-h1" text="The blog" />
      <p className="v-lead">Short, sharp and practical writing on third-party risk for senior professionals.</p>

      <div className="v-bbar">
        <nav className="v-pills" aria-label="Categories">
          <button className={!cat ? "on" : ""} onClick={() => setSp({})}>All</button>
          {cats.map((c) => <button key={c} className={cat === c ? "on" : ""} onClick={() => { setSp({ c }); setShown(PAGE); }}>{c}</button>)}
        </nav>
        <label className="v-search"><span className="sr-only">Search articles</span>
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l5 5" /></svg>
          <input type="search" placeholder="Search articles" value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} />
        </label>
      </div>

      {loading && <Loading />}{error && <ErrorBox message={error} />}

      {!filtering && featured && (
        <div className="v-top">
          <article className="v-big v-rv" aria-label="Featured article">
            <Link to={`/blog/${featured.slug}`} aria-hidden="true" tabIndex={-1}><PostMedia post={featured} /></Link>
            <div className="v-big__t">
              <Link to={categoryUrl(featured.category)} className="v-cat">{featured.category}</Link>
              <h2><Link to={`/blog/${featured.slug}`}>{featured.title}</Link></h2>
              <p>{featured.summary}</p>
              <p className="v-meta">{featured.author && `${featured.author} · `}{fmtDate(featured.published_at)} · {readTime(featured.body)} min read</p>
              <Link to={`/blog/${featured.slug}`} className="v-btn v-btn--light">Read article <Arrow /></Link>
            </div>
          </article>
          {popular.length > 0 && (
            <aside className="v-pop v-rv" aria-labelledby="pop-h">
              <h2 id="pop-h">Most popular</h2>
              <ol>{popular.map((p, i) => (
                <li key={p.id}><span>{i + 1}</span><div><h3><Link to={`/blog/${p.slug}`}>{p.title}</Link></h3><Link to={categoryUrl(p.category)} className="v-cat">{p.category}</Link></div></li>
              ))}</ol>
            </aside>
          )}
        </div>
      )}

      {data && (
        <div>
          <div className="v-sechead"><h2>{filtering ? `${matches.length} ${matches.length === 1 ? "article" : "articles"}${cat ? ` in ${cat}` : ""}` : "Most recent"}</h2>
            {filtering && <button className="v-link" style={{ background: "none", border: 0, borderBottom: "1px solid", cursor: "pointer", font: "inherit" }} onClick={() => { setSp({}); setQ(""); }}>Clear filters</button>}</div>
          <div className="v-posts v-posts--4">{list.slice(0, shown).map((p) => <PostCard key={p.id} post={p} />)}</div>
          {list.length > shown && <div className="v-more"><button className="v-btn v-btn--ghost v-btn--lg" onClick={() => setShown(shown + PAGE)}>Load more</button></div>}
          {filtering && !matches.length && <div className="v-state">Nothing matches that search.</div>}
          {!posts.length && <div className="v-state">Articles are coming soon.</div>}
        </div>
      )}
    </section>
  );
}

export function PostPage() {
  const { slug = "" } = useParams();
  const { site } = useOutletContext<{ site: SiteSettings | null }>();
  const { data: p, loading, error } = useAsync(() => api.getPost(slug), [slug]);
  const { data: all } = useAsync(() => api.getPosts());
  if (loading) return <Loading />;
  if (error || !p) return <div className="v-wrap v-page"><ErrorBox message={error ?? "Post not found"} /></div>;
  const url = location.href;
  const share = (base: string) => base + encodeURIComponent(url);
  const related = (all ?? []).filter((x: Post) => x.id !== p.id).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0, 3);
  return (
    <article>
      <Seo title={p.seo_title || p.title} description={p.seo_description || p.summary} image={p.cover_url} type="article"
        jsonLd={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.summary, datePublished: p.published_at, dateModified: p.updated_at, image: p.cover_url, author: p.author ? { "@type": "Person", name: p.author } : undefined }} />
      <header className="v-wrap v-page v-ph">
        <nav className="v-crumbs" aria-label="Breadcrumb"><Link to="/blog">Blog</Link><span aria-hidden="true">/</span><Link to={categoryUrl(p.category)}>{p.category}</Link></nav>
        <Split as="h1" className="v-h1" text={p.title} />
        {p.subtitle && <p className="v-lead">{p.subtitle}</p>}
        <div className="v-writer">
          {site?.author_photo_url && <img src={site.author_photo_url} alt={p.author ?? site.author_name} width={52} height={52} />}
          <p className="v-meta">{p.author && <b>{p.author}</b>}<span>{fmtDate(p.published_at)} · {readTime(p.body)} min read</span></p>
        </div>
      </header>
      <div className="v-wrap"><div className="v-pimg"><PostMedia post={p} /></div></div>
      <div className="v-wrap v-pbody">
        <div className="v-prose" dangerouslySetInnerHTML={{ __html: sanitize(p.body) }} />
        <div className="v-share"><span>Share</span>
          <a className="v-btn v-btn--ghost v-btn--sm" target="_blank" rel="noopener noreferrer" href={share("https://www.linkedin.com/sharing/share-offsite/?url=")}>LinkedIn</a>
          <a className="v-btn v-btn--ghost v-btn--sm" target="_blank" rel="noopener noreferrer" href={share("https://twitter.com/intent/tweet?url=")}>X</a>
        </div>
      </div>
      {related.length > 0 && (
        <section className="v-sec"><div className="v-wrap">
          <div className="v-head2"><div><Split as="h2" className="v-h2" style={{ fontSize: "clamp(1.9rem,3.6vw,3rem)" }} text="Related Readings" /></div><Link to="/blog" className="v-link">All articles <Arrow /></Link></div>
          <div className="v-posts">{related.map((r) => <PostCard key={r.id} post={r} />)}</div>
        </div></section>
      )}
    </article>
  );
}
