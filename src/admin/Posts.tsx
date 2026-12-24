import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, type Post, type PublishStatus } from "../api";
import { Confirm, ErrorBox, Field, Loading } from "../components/ui";
import type { FormEvent } from "react";
import { fmtDate, sanitize, useAsync } from "../lib";
import { Badge, Head, UploadButton, usePaged, Pager } from "./shared";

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
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (ref.current) ref.current.innerHTML = sanitize(value); /* initial only */ }, []); // eslint-disable-line
  const cmd = (c: string, v?: string) => { ref.current?.focus(); document.execCommand(c, false, v); onChange(ref.current!.innerHTML); };
  const link = () => { const u = prompt("Link URL (https://…)"); if (u && /^https?:\/\//.test(u)) cmd("createLink", u); };
  return (
    <div className="field"><label id="body-l">{label}</label>
      <div className="editor-toolbar" role="toolbar" aria-label="Formatting">
        {[["Heading", () => cmd("formatBlock", "h2")], ["Subheading", () => cmd("formatBlock", "h3")], ["Paragraph", () => cmd("formatBlock", "p")], ["Bold", () => cmd("bold")], ["Italic", () => cmd("italic")],
          ["Bullets", () => cmd("insertUnorderedList")], ["Numbered", () => cmd("insertOrderedList")], ["Quote", () => cmd("formatBlock", "blockquote")], ["Link", link]].map(([l, fn]) => (
          <button type="button" key={l as string} className="btn ghost small" onClick={fn as () => void}>{l as string}</button>))}
        <UploadButton label="Image" accept="image/*" onDone={(u) => cmd("insertImage", u)} />
      </div>
      <div ref={ref} className="editor prose" contentEditable role="textbox" aria-multiline aria-labelledby="body-l" suppressContentEditableWarning onInput={() => onChange(ref.current!.innerHTML)} />
    </div>
  );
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
  return (
    <div style={{ maxWidth: 820 }}>
      <Head title={id === "new" ? "Create post" : "Edit post"}><Badge v={p.status ?? "draft"} /><Link to="/admin/posts" className="btn ghost small">← Posts</Link></Head>
      {err && <ErrorBox message={err} />}{msg && <div className="alert ok" role="status">{msg}</div>}
      <Field label="Title">{(x) => <input {...x} placeholder="Post title" value={p.title} onChange={(e) => set("title", e.target.value)} />}</Field>
      <Field label="Subtitle">{(x) => <input {...x} placeholder="A short supporting line" value={p.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value)} />}</Field>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="post-cat">Category</label>
          <div className="row" style={{ flexWrap: "nowrap" }}>
            <select id="post-cat" value={p.category ?? ""} onChange={(e) => set("category", e.target.value)} style={{ flex: 1 }}>
              <option value="">Select a category…</option>
              {[...(cats ?? []), ...(p.category && !(cats ?? []).includes(p.category) ? [p.category] : [])].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button type="button" className="btn ghost" onClick={() => setCatOpen(true)}>+ New</button>
          </div>
        </div>
        <Field label="Author">{(x) => <input {...x} placeholder="Author name" value={p.author ?? ""} onChange={(e) => set("author", e.target.value)} />}</Field>
      </div>
      {catOpen && <CategoryDialog cats={cats ?? []} posts={allPosts ?? []} onChange={setCats} onClose={() => setCatOpen(false)} onPick={(c) => set("category", c)} />}
      <label className="row" style={{ marginBottom: "1rem" }}><input type="checkbox" checked={!!p.featured} onChange={(e) => set("featured", e.target.checked)} /> Feature on the blog home</label>
      <Field label="Summary" hint="Shown in the post list and used for sharing.">{(x) => <textarea {...x} placeholder="One or two sentences summarising the post" style={{ minHeight: 80 }} value={p.summary} onChange={(e) => set("summary", e.target.value)} />}</Field>
      <RichText value={p.body ?? ""} onChange={(h) => set("body", h)} />
      <div className="field"><label>Cover image</label><div className="row">{p.cover_url && <img src={p.cover_url} alt="Cover" style={{ height: 60, borderRadius: 4 }} />}<UploadButton label="Upload cover" accept="image/*" onDone={(u) => set("cover_url", u)} /></div></div>
      <div className="card" style={{ marginBottom: "1.25rem" }}><h3>SEO</h3>
        <Field label="URL slug" hint="Leave blank to generate from the title.">{(x) => <input {...x} placeholder="my-post-title" value={p.slug ?? ""} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} />}</Field>
        <Field label="SEO title">{(x) => <input {...x} placeholder="Title shown in search results" value={p.seo_title ?? ""} onChange={(e) => set("seo_title", e.target.value)} />}</Field>
        <Field label="SEO description">{(x) => <textarea {...x} placeholder="Description shown in search results" style={{ minHeight: 70 }} value={p.seo_description ?? ""} onChange={(e) => set("seo_description", e.target.value)} />}</Field></div>
      <div className="row">
        <button className="btn ghost" disabled={busy} onClick={() => save(live ? "published" : p.status === "unpublished" ? "unpublished" : "draft")}>{live ? "Update" : "Save as draft"}</button>
        {live ? <button className="btn secondary" disabled={busy} onClick={() => save("unpublished")}>Unpublish</button> : <button className="btn" disabled={busy} onClick={() => save("published")}>Publish</button>}
      </div>
    </div>
  );
}
