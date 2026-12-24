import { useState, type FormEvent } from "react";
import { api, type Episode } from "../api";
import { Confirm, ErrorBox, Field, Loading } from "../components/ui";
import { fmtDate, useAsync, youtubeId } from "../lib";
import { Head, usePaged, Pager } from "./shared";

const blank = (): Partial<Episode> => ({ title: "", description: "", youtube_url: "", type: "audio", chapter: "", book_id: "", published_at: new Date().toISOString().slice(0, 10) });

export default function AdminPodcast() {
  const { data, loading, error, setData } = useAsync(() => api.adminEpisodes());
  const pg = usePaged(data ?? []);
  const { data: books } = useAsync(() => api.adminBooks());
  const [edit, setEdit] = useState<Partial<Episode> | null>(null); const [del, setDel] = useState<Episode | null>(null); const [err, setErr] = useState("");
  async function save(e: FormEvent) {
    e.preventDefault(); setErr("");
    if (!edit?.title?.trim()) return setErr("Title is required.");
    const audio = edit.type === "audio";
    if (audio && !/^https?:\/\//.test(edit.audio_url?.trim() ?? "")) return setErr("Paste the audio link (e.g. a Spotify episode link).");
    if (!audio && !youtubeId(edit.youtube_url ?? "")) return setErr("Paste a valid YouTube link.");
    const s = await api.saveEpisode(audio ? { ...edit, youtube_url: "" } : { ...edit, audio_url: "" });
    setData(edit.id ? data!.map((x) => (x.id === s.id ? s : x)) : [s, ...data!]); setEdit(null);
  }
  return (
    <>
      <Head title="Podcast episodes"><button className="btn" onClick={() => setEdit(blank())}>Add episode</button></Head>
      {loading && <Loading />}{error && <ErrorBox message={error} />}
      {data && <><div className="table-wrap"><table><thead><tr><th>Date</th><th>Title</th><th>Format</th><th></th></tr></thead>
        <tbody>{pg.items.map((ep) => <tr key={ep.id}><td>{fmtDate(ep.published_at)}</td><td>{ep.title}<div className="muted">{ep.chapter}</div></td><td>{ep.type}</td>
          <td className="row"><button className="btn ghost small" onClick={() => setEdit(ep)}>Edit</button><button className="btn danger small" onClick={() => setDel(ep)}>Delete</button></td></tr>)}</tbody></table></div><Pager pg={pg} /></>}
      {edit && <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label="Episode"><form className="dialog" style={{ maxWidth: 560, maxHeight: "92vh", overflow: "auto" }} onSubmit={save}>
        <h3>{edit.id ? "Edit episode" : "Add episode"}</h3>{err && <ErrorBox message={err} />}
        <Field label="Title">{(p) => <input {...p} placeholder="Episode title" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />}</Field>
        <Field label="Type">{(p) => <select {...p} value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value as Episode["type"] })}><option value="audio">Audio podcast</option><option value="video">Video podcast</option></select>}</Field>
        {edit.type === "audio"
          ? <Field label="Audio link" hint="Spotify episode link (embedded on the site) or a direct .mp3 file.">{(p) => <input {...p} placeholder="https://open.spotify.com/episode/..." value={edit.audio_url ?? ""} onChange={(e) => setEdit({ ...edit, audio_url: e.target.value })} />}</Field>
          : <Field label="YouTube link" hint="Paste the video URL.">{(p) => <input {...p} placeholder="https://www.youtube.com/watch?v=…" value={edit.youtube_url} onChange={(e) => setEdit({ ...edit, youtube_url: e.target.value })} />}</Field>}
        <Field label="Duration" hint='e.g. "14 min"'>{(p) => <input {...p} placeholder="e.g. 14 min" value={edit.duration ?? ""} onChange={(e) => setEdit({ ...edit, duration: e.target.value })} />}</Field>
        <Field label="Description">{(p) => <textarea {...p} placeholder="What this episode covers" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />}</Field>
        <div className="form-grid">
          <Field label="Date">{(p) => <input {...p} type="date" value={edit.published_at} onChange={(e) => setEdit({ ...edit, published_at: e.target.value })} />}</Field>
          <Field label="Related book">{(p) => <select {...p} value={edit.book_id ?? ""} onChange={(e) => setEdit({ ...edit, book_id: e.target.value })}><option value="">None</option>{books?.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}</select>}</Field>
          <Field label="Chapter">{(p) => <input {...p} placeholder="e.g. Chapter 2" value={edit.chapter} onChange={(e) => setEdit({ ...edit, chapter: e.target.value })} />}</Field>
        </div>
        <div className="row"><button className="btn">Save</button><button type="button" className="btn ghost" onClick={() => setEdit(null)}>Cancel</button></div>
      </form></div>}
      {del && <Confirm title="Delete episode?" body={`“${del.title}” will be removed.`} onCancel={() => setDel(null)} onConfirm={async () => { await api.deleteEpisode(del.id); setData(data!.filter((x) => x.id !== del.id)); setDel(null); }} />}
    </>
  );
}
