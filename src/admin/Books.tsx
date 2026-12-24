import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, type Book } from "../api";
import { Cover, ErrorBox, Field, Loading, Confirm, Notice } from "../components/ui";
import { FEATURED_LIMIT, money, sanitize, useAsync } from "../lib";
import { Badge, Head, UploadButton, usePaged, Pager } from "./shared";
import { RichText } from "./Posts";

export default function Books() {
  const { data, loading, error, setData } = useAsync(() => api.adminBooks());
  const pg = usePaged(data ?? []);
  const [del, setDel] = useState<Book | null>(null);
  const toggle = async (b: Book) => { const s = await api.saveBook({ id: b.id, status: b.status === "published" ? "unpublished" : "published" }); setData(data!.map((x) => (x.id === b.id ? s : x))); };
  const [limit, setLimit] = useState(false);
  const featuredCount = data?.filter((b) => b.featured).length ?? 0;
  const feature = async (b: Book) => {
    if (!b.featured && featuredCount >= FEATURED_LIMIT) return setLimit(true);
    const s = await api.saveBook({ id: b.id, featured: !b.featured }); setData(data!.map((x) => (x.id === b.id ? s : x)));
  };
  return (
    <>
      <Head title="Books"><span className="muted" style={{ alignSelf: "center" }}>{featuredCount}/{FEATURED_LIMIT} featured on home</span><Link className="btn" to="/admin/books/new">Add book</Link></Head>
      {loading && <Loading />}{error && <ErrorBox message={error} />}
      {data && <><div className="table-wrap"><table>
        <thead><tr><th>Cover</th><th>Title</th><th>E-copy</th><th>Hard copy</th><th>Status</th><th>Featured</th><th></th></tr></thead>
        <tbody>{pg.items.map((b) => (
          <tr key={b.id}>
            <td style={{ width: 70 }}><div style={{ width: 48 }}><Cover book={b} alt={false} /></div></td>
            <td><strong>{b.title}</strong><div className="muted">{b.series}</div></td>
            <td>{money(b.ebook_price, b.currency)}</td>
            <td>{b.hardcopy_available ? money(b.hardcopy_price, b.currency) : "—"}</td>
            <td><Badge v={b.status} /></td>
            <td><label className="switch"><input type="checkbox" role="switch" checked={!!b.featured} onChange={() => feature(b)} aria-label={`Feature ${b.title} on the home page`} /><span /></label></td>
            <td className="row">
              <Link className="btn ghost small" to={`/admin/books/${b.id}`}>Edit</Link>
              <button className="btn ghost small" onClick={() => toggle(b)}>{b.status === "published" ? "Unpublish" : "Publish"}</button>
              <button className="btn danger small" onClick={() => setDel(b)}>Delete</button>
            </td>
          </tr>))}</tbody></table></div><Pager pg={pg} /></>}
      {limit && <Notice title="Featured limit reached" body={`You have reached the limit of ${FEATURED_LIMIT} featured books. Turn one off before featuring another.`} onClose={() => setLimit(false)} />}
      {del && <Confirm title="Delete book?" body={`“${del.title}” will be removed permanently.`} onCancel={() => setDel(null)}
        onConfirm={async () => { await api.deleteBook(del.id); setData(data!.filter((b) => b.id !== del.id)); setDel(null); }} />}
    </>
  );
}

export function BookForm() {
  const { id = "new" } = useParams(); const nav = useNavigate();
  const { data: all } = useAsync(() => api.adminBooks());
  const [limit, setLimit] = useState(false);
  const { data, loading } = useAsync(async () => (id === "new" ? null : (await api.adminBooks()).find((b) => b.id === id) ?? null), [id]);
  const [f, setF] = useState<Partial<Book> | null>(null);
  const [contents, setContents] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [ebook, setEbook] = useState("");
  if (loading) return <Loading />;
  const b: Partial<Book> = f ?? data ?? { title: "", subtitle: "", series: "", description: "", cover_url: "", contents: [], ebook_price: 0, hardcopy_price: 0, currency: "USD", hardcopy_available: false, status: "draft" };
  const set = <K extends keyof Book>(k: K, v: Book[K]) => setF({ ...b, [k]: v });
  const contentsText = f ? contents : (b.contents ?? []).join("\n");

  async function save(e: FormEvent, status?: Book["status"]) {
    e.preventDefault(); setErr("");
    if (!b.title?.trim()) return setErr("Title is required.");
    if (b.featured && (all ?? []).filter((x) => x.featured && x.id !== b.id).length >= FEATURED_LIMIT) return setLimit(true);
    setBusy(true);
    try { await api.saveBook({ ...b, sample_chapter_html: sanitize(b.sample_chapter_html ?? ""), status: status ?? b.status, contents: contentsText.split("\n").map((s) => s.trim()).filter(Boolean) }); nav("/admin/books"); }
    catch (x) { setErr((x as Error).message); setBusy(false); }
  }
  return (
    <form onSubmit={save} style={{ maxWidth: 760 }}>
      <Head title={id === "new" ? "Add book" : "Edit book"} />
      {err && <ErrorBox message={err} />}
      <div className="form-grid">
        <Field label="Title">{(p) => <input {...p} placeholder="Book title" value={b.title} onChange={(e) => set("title", e.target.value)} />}</Field>
        <Field label="Subtitle">{(p) => <input {...p} placeholder="A short supporting line" value={b.subtitle} onChange={(e) => set("subtitle", e.target.value)} />}</Field>
        <Field label="Subject / label" hint="Small label shown on the book, e.g. “Third-Party Risk · Book 4”.">{(p) => <input {...p} placeholder="e.g. Third-Party Risk · Book 4" value={b.series} onChange={(e) => set("series", e.target.value)} />}</Field>
        <Field label="Currency">{(p) => <input {...p} placeholder="USD" value={b.currency} onChange={(e) => set("currency", e.target.value.toUpperCase())} maxLength={3} />}</Field>
        <Field label="E-copy price">{(p) => <input {...p} placeholder="0.00" type="number" min={0} step="0.01" value={b.ebook_price} onChange={(e) => set("ebook_price", +e.target.value)} />}</Field>
        <Field label="Hard-copy price">{(p) => <input {...p} placeholder="0.00" type="number" min={0} step="0.01" value={b.hardcopy_price} onChange={(e) => set("hardcopy_price", +e.target.value)} />}</Field>
      </div>
      <label className="row" style={{ marginBottom: "1rem" }}><input type="checkbox" checked={!!b.hardcopy_available} onChange={(e) => set("hardcopy_available", e.target.checked)} /> Hard copy available</label>
      <label className="row" style={{ marginBottom: "1rem" }}><input type="checkbox" checked={!!b.featured} onChange={(e) => set("featured", e.target.checked)} /> Feature on the home page (max {FEATURED_LIMIT})</label>
      <Field label="Description">{(p) => <textarea {...p} placeholder="What the book covers" value={b.description} onChange={(e) => set("description", e.target.value)} />}</Field>
      <Field label="Contents" hint="One chapter per line.">{(p) => <textarea {...p} placeholder="One chapter per line" value={contentsText} onChange={(e) => { setF({ ...b }); setContents(e.target.value); }} />}</Field>
      <div className="card" style={{ marginBottom: "1.25rem" }}>
        <h3>Free sample chapter</h3>
        <p className="muted" style={{ fontSize: ".9rem", marginBottom: "1rem" }}>Readers can read this on the book page before buying. Leave the body empty to hide the preview.</p>
        <Field label="Chapter title">{(p) => <input {...p} placeholder="e.g. Chapter 1: Why third parties are your risk" value={b.sample_chapter_title ?? ""} onChange={(e) => set("sample_chapter_title", e.target.value)} />}</Field>
        <RichText label="Chapter text" value={b.sample_chapter_html ?? ""} onChange={(h) => set("sample_chapter_html", h)} />
      </div>
      <div className="field"><label>Cover image</label>
        <div className="row">{b.cover_url && <img className="cover-thumb" src={b.cover_url} alt="Current cover" />}<UploadButton label="Upload cover" accept="image/*" onDone={(u) => set("cover_url", u)} /></div></div>
      <div className="field"><label>E-book PDF</label>
        <div className="row"><UploadButton label="Upload PDF" accept="application/pdf" onDone={(_, n) => setEbook(n)} />{ebook && <span className="muted">{ebook}</span>}</div>
        <span className="hint">In live mode the API stores the file and links it to this book.</span></div>
      <div className="row">
        <button className="btn" disabled={busy}>Save</button>
        <button className="btn secondary" disabled={busy} onClick={(e) => save(e, b.status === "published" ? "unpublished" : "published")}>{b.status === "published" ? "Save & unpublish" : "Save & publish"}</button>
        <Link to="/admin/books" className="btn ghost">Cancel</Link>
      </div>
      {limit && <Notice title="Featured limit reached" body={`You have reached the limit of ${FEATURED_LIMIT} featured books. Turn one off in the books list before featuring another.`} onClose={() => setLimit(false)} />}
    </form>
  );
}
