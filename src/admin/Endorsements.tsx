import { useState, type FormEvent } from "react";
import { api, type Endorsement } from "../api";
import { Confirm, ErrorBox, Field, Loading } from "../components/ui";
import { useAsync } from "../lib";
import { Badge, Head, usePaged, Pager } from "./shared";

const blank = (): Partial<Endorsement> => ({ reviewer_name: "", reviewer_title: "", organisation: "", quote: "", book_id: "", status: "draft" });

export default function AdminEndorsements() {
  const { data, loading, error, setData } = useAsync(() => api.adminEndorsements());
  const pg = usePaged(data ?? []);
  const { data: books } = useAsync(() => api.adminBooks());
  const [edit, setEdit] = useState<Partial<Endorsement> | null>(null); const [del, setDel] = useState<Endorsement | null>(null); const [err, setErr] = useState("");
  async function save(e: FormEvent) {
    e.preventDefault(); setErr("");
    if (!edit?.reviewer_name?.trim() || !edit.quote?.trim()) return setErr("Name and quote are required.");
    const s = await api.saveEndorsement(edit);
    setData(edit.id ? data!.map((x) => (x.id === s.id ? s : x)) : [...data!, s]); setEdit(null);
  }
  const toggle = async (en: Endorsement) => { const s = await api.saveEndorsement({ id: en.id, status: en.status === "published" ? "draft" : "published" }); setData(data!.map((x) => (x.id === en.id ? s : x))); };
  return (
    <>
      <Head title="Endorsements"><button className="btn" onClick={() => setEdit(blank())}>Add endorsement</button></Head>
      {loading && <Loading />}{error && <ErrorBox message={error} />}
      {data && <><div className="table-wrap"><table><thead><tr><th>Reviewer</th><th>Quote</th><th>Status</th><th></th></tr></thead>
        <tbody>{pg.items.map((en) => <tr key={en.id}><td>{en.reviewer_name}<div className="muted">{en.reviewer_title}, {en.organisation}</div></td><td>“{en.quote}”</td><td><Badge v={en.status} /></td>
          <td className="row"><button className="btn ghost small" onClick={() => setEdit(en)}>Edit</button><button className="btn ghost small" onClick={() => toggle(en)}>{en.status === "published" ? "Unpublish" : "Publish"}</button><button className="btn danger small" onClick={() => setDel(en)}>Delete</button></td></tr>)}
          {!data.length && <tr><td colSpan={4} className="muted">None yet. The public section stays hidden until one is published.</td></tr>}</tbody></table></div><Pager pg={pg} /></>}
      {edit && <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label="Endorsement"><form className="dialog" style={{ maxWidth: 520 }} onSubmit={save}>
        <h3>{edit.id ? "Edit endorsement" : "Add endorsement"}</h3>{err && <ErrorBox message={err} />}
        <Field label="Quote">{(p) => <textarea {...p} placeholder="What the reviewer said about the book" value={edit.quote} onChange={(e) => setEdit({ ...edit, quote: e.target.value })} />}</Field>
        <Field label="Reviewer name">{(p) => <input {...p} placeholder="Full name" value={edit.reviewer_name} onChange={(e) => setEdit({ ...edit, reviewer_name: e.target.value })} />}</Field>
        <div className="form-grid"><Field label="Title">{(p) => <input {...p} placeholder="e.g. Chief Risk Officer" value={edit.reviewer_title} onChange={(e) => setEdit({ ...edit, reviewer_title: e.target.value })} />}</Field>
          <Field label="Organisation">{(p) => <input {...p} placeholder="Company or institution" value={edit.organisation} onChange={(e) => setEdit({ ...edit, organisation: e.target.value })} />}</Field></div>
        <Field label="Book (optional)">{(p) => <select {...p} value={edit.book_id ?? ""} onChange={(e) => setEdit({ ...edit, book_id: e.target.value })}><option value="">All books</option>{books?.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}</select>}</Field>
        <label className="row" style={{ marginBottom: "1rem" }}><input type="checkbox" checked={edit.status === "published"} onChange={(e) => setEdit({ ...edit, status: e.target.checked ? "published" : "draft" })} /> Published</label>
        <div className="row"><button className="btn">Save</button><button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button></div>
      </form></div>}
      {del && <Confirm title="Delete endorsement?" body="This removes the quote permanently." onCancel={() => setDel(null)} onConfirm={async () => { await api.deleteEndorsement(del.id); setData(data!.filter((x) => x.id !== del.id)); setDel(null); }} />}
    </>
  );
}
