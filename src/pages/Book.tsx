import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, type Format } from "../api";
import { ErrorBox } from "../components/ui";
import { Seo } from "../components/Seo";
import { money, useAsync } from "../lib";
import { Arrow, Cover, Endorsements, Loading } from "../site/ui";
import { track } from "../analytics";
import { Split } from "../site/Split";
import { Reviews } from "../site/Reviews";

export default function Book() {
  const { slug = "" } = useParams();
  const nav = useNavigate();
  const { data: book, loading, error } = useAsync(() => api.getBook(slug), [slug]);
  const { data: endorsements } = useAsync(() => api.getEndorsements());
  const { data: all } = useAsync(() => api.getBooks());
  const [format, setFormat] = useState<Format>("ebook");
  if (loading) return <Loading />;
  if (error || !book) return <div className="v-wrap v-page"><ErrorBox message={error ?? "Book not found"} /></div>;

  const idx = Math.max(0, (all ?? []).findIndex((b) => b.id === book.id));
  const opts: { f: Format; label: string; price: number; desc: string; off?: boolean }[] = [
    { f: "ebook", label: "E-copy", price: book.ebook_price, desc: "A PDF download, delivered by email and on your order screen straight after payment." },
    { f: "hardcopy", label: "Hard copy", price: book.hardcopy_price, desc: "A printed copy posted to your address.", off: !book.hardcopy_available },
  ];
  const buy = () => { track("begin_checkout", { book: book.slug, format }); nav(`/checkout/${book.slug}?format=${format}`); };
  const more = (all ?? []).filter((b) => b.id !== book.id).slice(0, 3);

  return (
    <>
      <Seo title={book.title} description={book.description} image={book.cover_url || undefined} type="book" />
      <section className="v-wrap v-page" style={{ paddingBottom: 0 }}>
        <nav className="v-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/books">Books</Link><span aria-hidden="true">/</span><span>{book.title}</span></nav>
      </section>
      <section className="v-wrap v-sec--tight">
        <div className="v-bd">
          <div className="v-bd__st"><Cover book={book} index={idx} /></div>
          <div className="v-bd__in">
            {book.series && <p className="v-tag"><i />{book.series}</p>}
            <Split as="h1" className="v-h1" text={book.title} />
            {book.subtitle && <p className="v-lead" style={{ color: "var(--v-ink)" }}>{book.subtitle}</p>}
            <p className="v-lead">{book.description}</p>
            <fieldset style={{ border: 0, padding: 0, margin: "2rem 0 0" }}>
              <legend className="sr-only">Choose a format</legend>
              <div className="v-fmt">
                {opts.map((o) => (
                  <label key={o.f} className={`${format === o.f ? "on" : ""}${o.off ? " off" : ""}`}>
                    <input type="radio" name="format" checked={format === o.f} disabled={o.off} onChange={() => setFormat(o.f)} />
                    <strong>{o.label}</strong>
                    <span className="v-price">{o.off ? "Unavailable" : money(o.price, book.currency)}</span>
                    <small>{o.desc}</small>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="v-row">
              <button className="v-btn v-btn--ink v-btn--lg" onClick={buy}>Buy {format === "ebook" ? "e-copy" : "hard copy"} <Arrow /></button>
              {book.sample_chapter_html && <Link className="v-btn v-btn--ghost v-btn--lg" to={`/books/${book.slug}/sample`} onClick={() => track("sample_view", { book: book.slug })}>Read a free chapter</Link>}
            </div>
            {book.contents.length > 0 && (
              <div style={{ marginTop: "3rem" }}>
                <p className="v-eye" style={{ marginBottom: "1.2rem" }}>Inside</p>
                <ol className="v-inside">{book.contents.map((c, i) => <li key={c}><span>{String(i + 1).padStart(2, "0")}</span>{c}</li>)}</ol>
              </div>
            )}
          </div>
        </div>
      </section>
      <Endorsements items={endorsements ?? []} bookId={book.id} />
      <Reviews bookId={book.id} />
      {more.length > 0 && (
        <section className="v-sec v-sec--tight"><div className="v-wrap">
          <div className="v-head2"><div><Split as="h2" className="v-h2" style={{ fontSize: "clamp(1.8rem,3.4vw,2.8rem)" }} text="More on the subject" /></div><Link to="/books" className="v-link">All books <Arrow /></Link></div>
          <div className="v-grid">{more.map((b) => (
            <article key={b.id} className="v-shop v-rv">
              <Link to={`/books/${b.slug}`} className="v-shop__st" aria-hidden="true" tabIndex={-1}><Cover book={b} index={(all ?? []).indexOf(b)} alt={false} /></Link>
              <div className="v-shop__b"><h3><Link to={`/books/${b.slug}`}>{b.title}</Link></h3><p className="v-mute" style={{ fontSize: ".94rem" }}>{b.subtitle}</p></div>
            </article>))}</div>
        </div></section>
      )}
    </>
  );
}
