import { useState, type FormEvent } from "react";
import { api, type Review } from "../api";
import { ErrorBox, Field } from "../components/ui";
import { useAsync, fmtDate } from "../lib";
import { Split } from "./Split";

export function Stars({ value, size = 18 }: { value: number; size?: number }) {
  return (
    <span className="v-stars" role="img" aria-label={`${value.toFixed(1).replace(/\.0$/, "")} out of 5 stars`} style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((n) => <i key={n} className={value >= n - 0.25 ? "on" : value >= n - 0.75 ? "half" : ""}>★</i>)}
    </span>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="v-pick" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} className={shown >= n ? "on" : ""}
          onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)} onClick={() => onChange(n)}>★</button>
      ))}
      <span className="v-pick__txt">{["Tap a star", "Poor", "Fair", "Good", "Very good", "Excellent"][shown]}</span>
    </div>
  );
}

export function Reviews({ bookId }: { bookId: string }) {
  const { data } = useAsync(() => api.getReviews(bookId), [bookId]);
  const list: Review[] = data ?? [];
  const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
  const [f, setF] = useState({ reviewer_name: "", title: "", comment: "", rating: 0 });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [sent, setSent] = useState(false);
  const [show, setShow] = useState(5);

  async function submit(e: FormEvent) {
    e.preventDefault(); setErr("");
    if (!f.rating) return setErr("Please choose a star rating.");
    if (!f.reviewer_name.trim()) return setErr("Please add your name.");
    if (f.comment.trim().length < 10) return setErr("Please write a few words about the book.");
    setBusy(true);
    try { await api.createReview({ book_id: bookId, ...f }); setSent(true); } catch (x) { setErr(x instanceof Error ? x.message : "Could not send your review."); }
    setBusy(false);
  }

  return (
    <section className="v-sec v-sec--tight" aria-labelledby="reviews-h">
      <div className="v-wrap">
        <div className="v-head2"><div><p className="v-eye">Reviews</p><Split as="h2" id="reviews-h" className="v-h2" text="What readers say." /></div></div>
        <div className="v-rev">
          <aside className="v-rev__sum">
            {list.length ? (<><p className="v-rev__avg">{avg.toFixed(1)}</p><Stars value={avg} size={22} /><p className="v-mute">{list.length} review{list.length > 1 ? "s" : ""}</p>
              <ul className="v-rev__bars">{[5, 4, 3, 2, 1].map((n) => { const c = list.filter((r) => r.rating === n).length; return <li key={n}><span>{n}★</span><b><i style={{ width: `${(c / list.length) * 100}%` }} /></b><span>{c}</span></li>; })}</ul></>)
              : <p className="v-mute">No reviews yet. Be the first to share what you thought.</p>}
          </aside>
          <div>
            {list.slice(0, show).map((r) => (
              <article key={r.id} className="v-rev__item">
                <header><Stars value={r.rating} size={16} /><span className="v-mute">{fmtDate(r.created_at)}</span></header>
                {r.title && <h3>{r.title}</h3>}
                <p>{r.comment}</p>
                <small>{r.reviewer_name}</small>
              </article>
            ))}
            {list.length > show && <button className="v-btn v-btn--ghost" onClick={() => setShow(show + 5)}>Show more reviews</button>}

            {sent ? (
              <div className="v-rev__thanks" role="status"><b>Thank you.</b> Your review has been received and will appear once it has been approved.</div>
            ) : (
              <form className="v-rev__form" onSubmit={submit} noValidate>
                <h3>Write a review</h3>
                {err && <ErrorBox message={err} />}
                <StarPicker value={f.rating} onChange={(rating) => setF({ ...f, rating })} />
                <div className="form-grid">
                  <Field label="Your name">{(p) => <input {...p} placeholder="Your name" value={f.reviewer_name} maxLength={80} onChange={(e) => setF({ ...f, reviewer_name: e.target.value })} autoComplete="name" />}</Field>
                  <Field label="Headline (optional)">{(p) => <input {...p} placeholder="Sum up your review in a few words" value={f.title} maxLength={100} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
                </div>
                <Field label="Your review">{(p) => <textarea {...p} placeholder="What did you think of the book?" rows={4} value={f.comment} maxLength={2000} onChange={(e) => setF({ ...f, comment: e.target.value })} />}</Field>
                <button className="v-btn v-btn--ink" disabled={busy}>{busy ? "Sending…" : "Submit review"}</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
