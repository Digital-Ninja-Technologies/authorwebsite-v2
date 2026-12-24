import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, type Post, type PublishStatus } from "../api";
import { Confirm, ErrorBox, Field, Loading } from "../components/ui";
import type { FormEvent } from "react";
import { fmtDate, sanitize, useAsync } from "../lib";
import { Badge, Head, UploadButton, usePaged, Pager } from "./shared";
import { WordEditor } from "./WordEditor";

export function CategoryDialog({ cats, posts, onChange, onClose, onPick }: { cats: string[]; posts: Post[]; onChange: (c: string[]) => void; onClose: () => void; onPick?: (c: string) => void }) {
  const [name, setName] = useState(""); const [err, setErr] = useState("");
  async function add(e: FormEvent) {
    e.preventDefault(); setErr("");
    try { const list = await api.addCategory(name); onChange(list); const n = name.trim(); setName(""); if (onPick) { onPick(n); onClose(); } } catch (x) { setErr((x as Error).message); }
  }
  async function remove(c: string) { setErr(""); try { onChange(await api.deleteCategory(c)); } catch (x) { setErr((x as Error).message); } }
  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label="Categories">
      <div className="dialog stack" style={{ maxWidth: 480 }}>
        <h3>Blog categories</h3>
        {err && <ErrorBox message={err} />}
        <form onSubmit={add} className="row" style={{ alignItems: "flex-end" }}>
          <div style={{ flex: 1 }}><Field label="New category">{(x) => <input {...x} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Case studies" autoFocus />}</Field></div>
          <button className="btn" style={{ marginBottom: "1rem" }}>Add</button>
        </form>
        <ul className="cat-list">
          {cats.map((c) => { const n = posts.filter((p) => p.category === c).length; return (
            <li key={c}><span>{c}<small className="muted"> · {n} post{n === 1 ? "" : "s"}</small></span>
              <button type="button" className="btn ghost small" disabled={n > 0} title={n > 0 ? "Used by posts" : "Delete category"} onClick={() => remove(c)}>Delete</button></li>); })}
          {!cats.length && <li className="muted">No categories yet.</li>}
        </ul>
        <div className="row"><button type="button" className="btn ghost" onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}

export default function Posts() {
  const { data, loading, error, setData } = useAsync(() => api.adminPosts());
  const [filter, setFilter] = useState(""); const [del, setDel] = useState<Post | null>(null);
  const { data: cats, setData: setCats } = useAsync(() => api.adminCategories()); const [catOpen, setCatOpen] = useState(false);
  const rows = (data ?? []).filter((p) => !filter || p.status === filter).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const pg = usePaged(rows, filter);
  const toggle = async (p: Post) => { const s = await api.setPostStatus(p.id, p.status === "published" ? "unpublished" : "published"); setData(data!.map((x) => (x.id === p.id ? s : x))); };
  return (
    <>
      <Head title="Blog posts">
        <select className="input" style={{ width: "auto" }} aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">All</option><option value="draft">Draft</option><option value="published">Published</option><option value="unpublished">Unpublished</option></select>
        <button className="btn secondary" onClick={() => setCatOpen(true)}>Categories</button>
        <Link className="btn" to="/admin/posts/new">Create post</Link>
      </Head>
      {loading && <Loading />}{error && <ErrorBox message={error} />}
      {data && <><div className="table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Date</th><th></th></tr></thead>
        <tbody>{pg.items.map((p) => <tr key={p.id}><td><strong>{p.title}</strong></td><td>{p.category}</td><td><Badge v={p.status} /></td><td>{fmtDate(p.published_at ?? p.updated_at)}</td>
          <td className="row"><Link className="btn ghost small" to={`/admin/posts/${p.id}`}>Edit</Link>
            <button className="btn ghost small" onClick={() => toggle(p)}>{p.status === "published" ? "Unpublish" : "Publish"}</button>
            <button className="btn danger small" onClick={() => setDel(p)}>Delete</button></td></tr>)}
          {!rows.length && <tr><td colSpan={5} className="muted">No posts.</td></tr>}</tbody></table></div><Pager pg={pg} /></>}
      {catOpen && <CategoryDialog cats={cats ?? []} posts={data ?? []} onChange={setCats} onClose={() => setCatOpen(false)} />}
      {del && <Confirm title="Delete post permanently?" body={`“${del.title}” will be removed and cannot be recovered. To take it offline but keep it, use Unpublish instead.`} onCancel={() => setDel(null)}
        onConfirm={async () => { await api.deletePost(del.id); setData(data!.filter((x) => x.id !== del.id)); setDel(null); }} />}
    </>
  );
}

export function RichText({ value, onChange, label = "Body" }: { value: string; onChange: (html: string) => void; label?: string }) {
  return <WordEditor value={value} onChange={onChange} label={label} minHeight={360} />;
}

export function PostEditor() {
  const { id = "new" } = useParams(); const nav = useNavigate();
  const { data, loading } = useAsync(async () => (id === "new" ? null : api.adminPost(id)), [id]);
  const [p, setP] = useState<Partial<Post> | null>(null);
  const { data: cats, setData: setCats } = useAsync(() => api.adminCategories()); const { data: allPosts } = useAsync(() => api.adminPosts()); const [catOpen, setCatOpen] = useState(false);
  const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { setP(data ?? { title: "", subtitle: "", category: "", summary: "", body: "", status: "draft", slug: "", cover_url: "", seo_title: "", seo_description: "" }); }, [data]);
  if (loading || !p) return <Loading />;
  const set = <K extends keyof Post>(k: K, v: Post[K]) => setP({ ...p, [k]: v });

  async function save(status: PublishStatus) {
    setErr(""); setMsg("");
    if (!p!.title?.trim()) return setErr("Title is required.");
    if (!p!.category?.trim()) return setErr("Choose a category.");
    if (status === "published" && !p!.summary?.trim()) return setErr("Add a summary before publishing.");
    setBusy(true);
    try {
      const saved = await api.savePost({ ...p, body: sanitize(p!.body ?? ""), status });
      setMsg(status === "published" ? "Published." : status === "unpublished" ? "Unpublished." : "Saved as draft.");
      if (id === "new") nav(`/admin/posts/${saved.id}`, { replace: true }); else setP(saved);
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }
  const live = p.status === "published";
  const slug = p.slug || (p.title ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return (
    <div className="wp">
      <Head title={id === "new" ? "Add new post" : "Edit post"}><Badge v={p.status ?? "draft"} /><Link to="/admin/posts" className="btn ghost small">← All posts</Link></Head>
      {err && <ErrorBox message={err} />}{msg && <div className="alert ok" role="status">{msg}</div>}
      <div className="wp__grid">
        <div className="wp__main">
          <input className="wp__title" aria-label="Title" placeholder="Add title" value={p.title} onChange={(e) => set("title", e.target.value)} />
          <p className="wp__link"><b>Permalink:</b> /blog/<span>{slug || "post-title"}</span></p>
          <input className="wp__sub" aria-label="Subtitle" placeholder="Add a subtitle (optional)" value={p.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value)} />
          <WordEditor label="Content" value={p.body ?? ""} onChange={(h) => set("body", h)} />
        </div>
        <aside className="wp__side">
          <section className="wp__box"><h3>Publish</h3>
            <p className="wp__row"><span>Status</span><Badge v={p.status ?? "draft"} /></p>
            {p.updated_at && <p className="wp__row"><span>Last saved</span><b>{fmtDate(p.updated_at)}</b></p>}
            <div className="wp__actions">
              <button className="btn ghost" disabled={busy} onClick={() => save(live ? "published" : p.status === "unpublished" ? "unpublished" : "draft")}>{live ? "Update" : "Save draft"}</button>
              {live ? <button className="btn secondary" disabled={busy} onClick={() => save("unpublished")}>Unpublish</button> : <button className="btn" disabled={busy} onClick={() => save("published")}>Publish</button>}
            </div>
            {live && slug && <a className="wp__view" href={`#/blog/${slug}`} target="_blank" rel="noopener noreferrer">View post ↗</a>}
          </section>
          <section className="wp__box"><h3>Category</h3>
            <div className="row" style={{ flexWrap: "nowrap" }}>
              <select id="post-cat" className="input" aria-label="Category" value={p.category ?? ""} onChange={(e) => set("category", e.target.value)} style={{ flex: 1 }}>
                <option value="">Select a category…</option>
                {[...(cats ?? []), ...(p.category && !(cats ?? []).includes(p.category) ? [p.category] : [])].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <button type="button" className="btn ghost" onClick={() => setCatOpen(true)}>+ New</button>
            </div>
            <label className="row" style={{ marginTop: "1rem" }}><input type="checkbox" checked={!!p.featured} onChange={(e) => set("featured", e.target.checked)} /> Feature on the blog home</label>
          </section>
          <section className="wp__box"><h3>Featured image</h3>
            {p.cover_url ? <img className="wp__cover" src={p.cover_url} alt="Featured" /> : <p className="muted">No image set. A branded graphic is used instead.</p>}
            <div className="row"><UploadButton label={p.cover_url ? "Replace image" : "Set featured image"} accept="image/*" onDone={(u) => set("cover_url", u)} />{p.cover_url && <button type="button" className="btn ghost small" onClick={() => set("cover_url", "")}>Remove</button>}</div>
          </section>
          <section className="wp__box"><h3>Excerpt</h3>
            <Field label="Summary" hint="Shown in the post list and used for sharing.">{(x) => <textarea {...x} placeholder="One or two sentences summarising the post" style={{ minHeight: 90 }} value={p.summary} onChange={(e) => set("summary", e.target.value)} />}</Field>
          </section>
          <section className="wp__box"><h3>Author</h3>
            <Field label="Author name">{(x) => <input {...x} placeholder="Author name" value={p.author ?? ""} onChange={(e) => set("author", e.target.value)} />}</Field>
          </section>
          <section className="wp__box"><h3>SEO &amp; URL</h3>
            <Field label="URL slug" hint="Leave blank to generate from the title.">{(x) => <input {...x} placeholder="my-post-title" value={p.slug ?? ""} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} />}</Field>
            <Field label="SEO title">{(x) => <input {...x} placeholder="Title shown in search results" value={p.seo_title ?? ""} onChange={(e) => set("seo_title", e.target.value)} />}</Field>
            <Field label="SEO description">{(x) => <textarea {...x} placeholder="Description shown in search results" style={{ minHeight: 70 }} value={p.seo_description ?? ""} onChange={(e) => set("seo_description", e.target.value)} />}</Field>
          </section>
        </aside>
      </div>
      {catOpen && <CategoryDialog cats={cats ?? []} posts={allPosts ?? []} onChange={setCats} onClose={() => setCatOpen(false)} onPick={(c) => set("category", c)} />}
    </div>
  );
}
