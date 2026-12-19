import { useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { ErrorBox } from "../components/ui";
import { Seo } from "../components/Seo";
import { money, sanitize, useAsync } from "../lib";
import { Arrow, Cover, Loading } from "../site/ui";
import { track } from "../analytics";
import { Split } from "../site/Split";

export default function Sample() {
  const { slug = "" } = useParams();
  const nav = useNavigate();
  const { data: book, loading, error } = useAsync(() => api.getBook(slug), [slug]);
  const { data: all } = useAsync(() => api.getBooks());
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = () => { const h = document.documentElement; const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight); if (bar.current) bar.current.style.width = `${Math.min(100, p * 100)}%`; };
    window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f);
  }, []);
  if (loading) return <Loading />;
  if (error || !book) return <div className="v-wrap v-page"><ErrorBox message={error ?? "Book not found"} /></div>;
  if (!book.sample_chapter_html) return (
    <section className="v-wrap v-narrow v-page"><Split as="h1" className="v-h1" style={{ fontSize: "clamp(2.2rem,5vw,3.6rem)" }} text="No sample available yet" />
      <p className="v-lead">A free chapter for this book has not been published.</p>
      <div className="v-row" style={{ marginTop: "2rem" }}><Link to={`/books/${book.slug}`} className="v-btn v-btn--ink">Back to the book</Link></div></section>
  );
  const idx = Math.max(0, (all ?? []).findIndex((b) => b.id === book.id));
  const buy = (format: "ebook" | "hardcopy") => { track("begin_checkout", { book: book.slug, format, from: "sample" }); nav(`/checkout/${book.slug}?format=${format}`); };
  return (
    <>
      <Seo title={`Free sample: ${book.title}`} description={`Read a free chapter of ${book.title} before you buy.`} />
      <div className="v-prog" ref={bar} aria-hidden="true" />
      <section className="v-wrap v-page">
        <nav className="v-crumbs" aria-label="Breadcrumb"><Link to="/books">Books</Link><span aria-hidden="true">/</span><Link to={`/books/${book.slug}`}>{book.title}</Link><span aria-hidden="true">/</span><span>Free chapter</span></nav>
        <p className="v-tag" style={{ marginTop: "2rem" }}><i />Free sample chapter</p>
        <Split as="h1" className="v-h1" style={{ fontSize: "clamp(2.4rem, 6vw, 5rem)", maxWidth: "16ch" }} text={book.sample_chapter_title || "Sample chapter"} />
        <p className="v-lead">From <Link to={`/books/${book.slug}`} className="v-link"><b>{book.title}</b></Link>{book.subtitle && `: ${book.subtitle}`}</p>
      </section>
      <section className="v-wrap" style={{ paddingTop: "2rem" }}>
        <div className="v-read">
          <div>
            <div className="v-prose" dangerouslySetInnerHTML={{ __html: sanitize(book.sample_chapter_html) }} />
            <div className="v-end">
              <p className="v-eye">End of preview</p>
              <Split as="h2" className="v-h2" style={{ fontSize: "clamp(2rem,4.5vw,3.4rem)" }} text="Keep reading." />
              <p>The full book continues with {book.contents.slice(1, 3).join(", ").toLowerCase() || "the rest of the lifecycle"} and more.</p>
              <div className="v-row" style={{ justifyContent: "center" }}>
                <button className="v-btn v-btn--signal v-btn--lg" onClick={() => buy("ebook")}>Buy the e-copy <Arrow /></button>
                <Link to={`/books/${book.slug}`} className="v-btn v-btn--ghost-d v-btn--lg">Back to the book</Link>
              </div>
            </div>
          </div>
          <aside className="v-card" aria-label="Buy this book">
            <Cover book={book} index={idx} alt={false} />
            <h3 className="v-h3" style={{ marginTop: "1.4rem" }}>{book.title}</h3>
            <p className="v-mute" style={{ fontSize: ".9rem", margin: ".4rem 0 1.2rem" }}>Enjoyed the preview? Get the full book.</p>
            <div style={{ display: "grid", gap: ".6rem" }}>
              <button className="v-btn v-btn--ink v-btn--block" onClick={() => buy("ebook")}>E-copy · {money(book.ebook_price, book.currency)}</button>
              {book.hardcopy_available && <button className="v-btn v-btn--ghost v-btn--block" onClick={() => buy("hardcopy")}>Hard copy · {money(book.hardcopy_price, book.currency)}</button>}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
