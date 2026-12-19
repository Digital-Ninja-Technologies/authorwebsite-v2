import type { ReactNode } from "react";
import { useId } from "react";
import { Link } from "react-router-dom";
import type { Book, Endorsement } from "../api";
import { money } from "../lib";

export function Field({ label, error, hint, children }: {
  label: string; error?: string; hint?: string; children: (p: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": error ? id + "-e" : undefined })}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && <span className="err" id={id + "-e"} role="alert">{error}</span>}
    </div>
  );
}

const variants = ["", "cover--paper", "cover--deep"];
export function Cover({ book, index = 0, alt = true }: { book: Pick<Book, "title" | "subtitle" | "series" | "cover_url">; index?: number; alt?: boolean }) {
  if (book.cover_url) return <span className="cover-wrap"><img className="cover-img" src={book.cover_url} alt={alt ? `Cover of ${book.title}` : ""} loading="lazy" /></span>;
  const label = book.series.split("·").pop()?.trim() || "TPRM";
  return (
    <span className="cover-wrap" role={alt ? "img" : undefined} aria-label={alt ? `Cover of ${book.title}` : undefined} aria-hidden={alt ? undefined : true}>
      <span className={`cover ${variants[index % 3]}`}>
        <span className="cover__kicker">{label}</span>
        <span className="cover__marks">{[0, 1, 2].map((n) => <i key={n} className={n === index % 3 ? "on" : ""} />)}</span>
        <span className="cover__body"><span className="cover__rule" style={{ display: "block" }} /><span className="cover__title" style={{ display: "block" }}>{book.title}</span>{book.subtitle && <span className="cover__sub" style={{ display: "block" }}>{book.subtitle}</span>}</span>
        <span className="cover__foot">TPRM</span>
      </span>
    </span>
  );
}

// Decorative spines: [height %, width px, tone, band]
const spines: [number, number, string, number][] = [
  [86, 30, "a", 1], [72, 24, "b", 0], [92, 34, "c", 2], [78, 26, "d", 1], [68, 22, "a", 0], [84, 32, "b", 2], [74, 26, "c", 0],
];
const Spine = ({ s }: { s: [number, number, string, number] }) => (
  <i className={`spine spine--${s[2]} spine--band${s[3]}`} style={{ height: `${s[0]}%`, width: s[1] }} aria-hidden="true" />
);

export function Bookcase({ books }: { books: Book[] }) {
  return (
    <div className="bookcase reveal" role="group" aria-label="The books">
      <div className="bookcase__shelf">
        {[spines[0], spines[1], spines[2]].map((s, i) => <Spine key={i} s={s} />)}
        <i className="spine spine--lean" aria-hidden="true" />
        {[spines[3], spines[4]].map((s, i) => <Spine key={i} s={s} />)}
        <span className="bookend" aria-hidden="true" />
        <span className="plant" aria-hidden="true"><i /><i /><i /><b /></span>
        <span className="board" aria-hidden="true" />
      </div>
      <div className="bookcase__shelf bookcase__shelf--feature">
        {books.map((b, i) => (
          <Link key={b.id} to={`/books/${b.slug}`} className={`feature feature--${i}`} aria-label={`${b.title}: view book`}>
            <Cover book={b} index={i} alt={false} />
          </Link>
        ))}
        <i className="spine spine--lean spine--r" aria-hidden="true" />
        <span className="board" aria-hidden="true" />
      </div>
    </div>
  );
}

export const Loading = ({ label = "Loading…" }: { label?: string }) => <div className="state" role="status">{label}</div>;
export const ErrorBox = ({ message }: { message: string }) => <div className="alert error" role="alert">{message}</div>;

export function BookCard({ book, index = 0 }: { book: Book; index?: number }) {
  return (
    <article className="book-card reveal">
      <Link to={`/books/${book.slug}`}><Cover book={book} index={index} /></Link>
      {book.series && <span className="mono muted" style={{ marginTop: ".6rem" }}>{book.series}</span>}
      <h3><Link to={`/books/${book.slug}`} style={{ color: "inherit" }}>{book.title}</Link></h3>
      <div className="price">
        {money(book.ebook_price, book.currency)} e-copy{book.hardcopy_available && <> · {money(book.hardcopy_price, book.currency)} hard copy</>}
      </div>
      <Link to={`/books/${book.slug}`} className="btn small" style={{ alignSelf: "flex-start", marginTop: ".4rem" }}>Buy <span className="arw" aria-hidden="true">→</span></Link>
    </article>
  );
}

// Hides itself entirely when there are none, so the layout never looks empty.
export function Endorsements({ items, bookId }: { items: Endorsement[]; bookId?: string }) {
  const list = bookId ? items.filter((e) => !e.book_id || e.book_id === bookId) : items;
  if (!list.length) return null;
  return (
    <section className="section" aria-labelledby="endorse-h">
      <div className="container">
        <div className="shead"><div><p className="eyebrow">Endorsements</p><h2 id="endorse-h">What senior<br />leaders say.</h2></div></div>
        <div className="quotes">
          {list.map((e) => (
            <blockquote key={e.id} className="card quote reveal">
              <p>“{e.quote}”</p>
              <cite>{e.reviewer_name}, {e.reviewer_title}, {e.organisation}</cite>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Notice({ title, body, onClose }: { title: string; body: string; onClose: () => void }) {
  return (
    <div className="dialog-backdrop" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="dialog stack">
        <h3>{title}</h3><p className="muted">{body}</p>
        <div className="row"><button className="btn" onClick={onClose} autoFocus>Got it</button></div>
      </div>
    </div>
  );
}

export function Confirm({ title, body, confirmLabel = "Delete", onConfirm, onCancel }: {
  title: string; body: string; confirmLabel?: string; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="dialog stack">
        <h3>{title}</h3><p className="muted">{body}</p>
        <div className="row"><button className="btn danger" onClick={onConfirm} autoFocus>{confirmLabel}</button><button className="btn ghost" onClick={onCancel}>Cancel</button></div>
      </div>
    </div>
  );
}
