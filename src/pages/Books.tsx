import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, type Book } from "../api";
import { ErrorBox } from "../components/ui";
import { Seo } from "../components/Seo";
import { money, useAsync } from "../lib";
import { Arrow, Cover, Loading } from "../site/ui";
import { Split } from "../site/Split";

type Sort = "latest" | "title" | "low" | "high";
const PER = [12, 24, 48];
const cheapest = (b: Book) => Math.min(b.ebook_price, b.hardcopy_available ? b.hardcopy_price : Infinity);

function Item({ b, i, list }: { b: Book; i: number; list: boolean }) {
  return (
    <article className="v-shop v-rv">
      <Link to={`/books/${b.slug}`} className="v-shop__st" aria-hidden="true" tabIndex={-1}><Cover book={b} index={i} alt={false} /></Link>
      <div className="v-shop__b">
        <p className="v-bk__lab">{b.series || "Book"}</p>
        <h3><Link to={`/books/${b.slug}`}>{b.title}</Link></h3>
        {(list || b.subtitle) && <p className="v-mute" style={{ fontSize: ".94rem" }}>{list ? b.description : b.subtitle}</p>}
        <div className="v-tags"><span>E-copy</span>{b.hardcopy_available && <span>Hard copy</span>}{b.sample_chapter_html && <span>Free chapter</span>}</div>
        <div className="v-shop__f">
          <span className="v-price"><small>from</small>{money(cheapest(b), b.currency)}</span>
          <Link to={`/books/${b.slug}`} className="v-btn v-btn--ink v-btn--sm" aria-label={`Buy ${b.title}`}>Buy <Arrow /></Link>
        </div>
      </div>
    </article>
  );
}

export default function Books() {
  const { data, loading, error } = useAsync(() => api.getBooks());
  const [q, setQ] = useState(""); const [series, setSeries] = useState(""); const [format, setFormat] = useState("");
  const [sort, setSort] = useState<Sort>("latest"); const [per, setPer] = useState(PER[0]); const [page, setPage] = useState(1); const [list, setList] = useState(false);
  const books = data ?? [];
  const base = (b: Book) => b.series.split("·")[0].trim();
  const seriesList = useMemo(() => [...new Set(books.map(base).filter(Boolean))], [books]);

  const shown = useMemo(() => {
    let r = books.filter((b) => (!series || base(b) === series) && (!format || (format === "hardcopy" ? b.hardcopy_available : true)) && (!q.trim() || (b.title + " " + b.subtitle + " " + b.description).toLowerCase().includes(q.toLowerCase())));
    if (sort === "title") r = [...r].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "low") r = [...r].sort((a, b) => cheapest(a) - cheapest(b));
    if (sort === "high") r = [...r].sort((a, b) => cheapest(b) - cheapest(a));
    return r;
  }, [books, q, series, format, sort]);
  const pages = Math.max(1, Math.ceil(shown.length / per));
  const cur = Math.min(page, pages);
  const slice = shown.slice((cur - 1) * per, cur * per);
  const reset = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setPage(1); };

  return (
    <section className="v-wrap v-page">
      <Seo title="Books" description="Books on third-party risk management, as e-copies and hard copies." />
      <nav className="v-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>Books</span></nav>
      <Split as="h1" className="v-h1" text="Books" />
      <p className="v-lead">One subject, written for practitioners. Every book has a free chapter you can read before you buy.</p>

      <div className="v-bar2">
        <label className="v-search"><span className="sr-only">Search books</span>
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l5 5" /></svg>
          <input type="search" placeholder="Search books" value={q} onChange={(e) => reset(setQ)(e.target.value)} />
        </label>
        {seriesList.length > 1 && <label className="v-sel"><span className="sr-only">Subject</span><select value={series} onChange={(e) => reset(setSeries)(e.target.value)}><option value="">All subjects</option>{seriesList.map((s) => <option key={s}>{s}</option>)}</select></label>}
        <label className="v-sel"><span className="sr-only">Format</span><select value={format} onChange={(e) => reset(setFormat)(e.target.value)}><option value="">All formats</option><option value="hardcopy">Hard copy available</option></select></label>
        <label className="v-sel"><span className="sr-only">Sort</span><select value={sort} onChange={(e) => setSort(e.target.value as Sort)}><option value="latest">Latest</option><option value="title">Title A–Z</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label>
        {books.length > PER[0] && <label className="v-sel"><span className="sr-only">Per page</span><select value={per} onChange={(e) => { setPer(+e.target.value); setPage(1); }}>{PER.map((n) => <option key={n} value={n}>Show {n}</option>)}</select></label>}
        <div className="v-seg" role="group" aria-label="View">
          <button className={!list ? "on" : ""} onClick={() => setList(false)} aria-label="Grid view" aria-pressed={!list}><svg viewBox="0 0 16 16"><path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z" /></svg></button>
          <button className={list ? "on" : ""} onClick={() => setList(true)} aria-label="List view" aria-pressed={list}><svg viewBox="0 0 16 16"><path d="M1 2h14v3H1zM1 7h14v3H1zM1 12h14v3H1z" /></svg></button>
        </div>
        {pages > 1 && <div className="v-pager" aria-label="Pagination"><button onClick={() => setPage(cur - 1)} disabled={cur <= 1} aria-label="Previous page">←</button><span>{cur} <i>of {pages}</i></span><button onClick={() => setPage(cur + 1)} disabled={cur >= pages} aria-label="Next page">→</button></div>}
      </div>

      {loading && <Loading />}{error && <ErrorBox message={error} />}
      <div className={`v-grid${list ? " v-grid--list" : ""}`}>{slice.map((b) => <Item key={b.id} b={b} i={books.indexOf(b)} list={list} />)}</div>
      {!loading && !error && !shown.length && <div className="v-state">{books.length ? "No books match your search." : "Books are coming soon."}</div>}
      <p className="v-note">Need copies for a team? <Link to="/consulting">Talk to us</Link>.</p>
    </section>
  );
}
