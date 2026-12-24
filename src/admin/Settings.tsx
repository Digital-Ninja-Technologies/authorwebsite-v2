import { useEffect, useState, type FormEvent } from "react";
import { api, type SiteSettings } from "../api";
import { ErrorBox, Field, Loading } from "../components/ui";
import { useAsync } from "../lib";
import { Head, UploadButton } from "./shared";

export default function Settings() {
  const { data, loading, error } = useAsync(() => api.getSite());
  const [s, setS] = useState<SiteSettings | null>(null); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  useEffect(() => { if (data) setS(data); }, [data]);
  if (loading || !s) return <Loading />;
  if (error) return <ErrorBox message={error} />;
  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setS({ ...s, [k]: v });
  const lines = (a: string[]) => a.join("\n");
  const unlines = (t: string) => t.split("\n").map((x) => x.trim()).filter(Boolean);
  async function save(e: FormEvent) {
    e.preventDefault(); setMsg(""); setErr("");
    try { await api.saveSettings(s!); setMsg("Settings saved."); } catch (x) { setErr((x as Error).message); }
  }
  return (
    <form onSubmit={save} style={{ maxWidth: 720 }}>
      <Head title="Settings" />
      {msg && <div className="alert ok" role="status">{msg}</div>}{err && <ErrorBox message={err} />}
      <div className="card stack"><h3>Author</h3>
        <Field label="Name">{(p) => <input {...p} placeholder="Author name" value={s.author_name} onChange={(e) => set("author_name", e.target.value)} />}</Field>
        <Field label="One-line positioning">{(p) => <input {...p} placeholder="Trainer and consultant in third-party risk management." value={s.tagline} onChange={(e) => set("tagline", e.target.value)} />}</Field>
        <Field label="Bio">{(p) => <textarea {...p} placeholder="A short biography" value={s.author_bio} onChange={(e) => set("author_bio", e.target.value)} />}</Field>
        <Field label="Experience highlights" hint="One per line.">{(p) => <textarea {...p} placeholder="One highlight per line" style={{ minHeight: 90 }} value={lines(s.author_experience)} onChange={(e) => set("author_experience", unlines(e.target.value))} />}</Field>
        <div className="field"><label>Photo</label><div className="row">{s.author_photo_url && <img src={s.author_photo_url} alt="Author" style={{ height: 80, borderRadius: 4 }} />}<UploadButton label="Upload photo" accept="image/*" onDone={(u) => set("author_photo_url", u)} /></div></div>
        <Field label="Social links" hint="One per line as: Label | https://url">{(p) => <textarea {...p} placeholder="LinkedIn | https://linkedin.com/in/your-name" style={{ minHeight: 80 }} value={s.social_links.map((l) => `${l.label} | ${l.url}`).join("\n")}
          onChange={(e) => set("social_links", unlines(e.target.value).map((l) => { const [label, url] = l.split("|").map((x) => x.trim()); return { label, url: url ?? "" }; }).filter((l) => l.label && l.url))} />}</Field>
      </div>
      <div className="card stack" style={{ marginTop: "1.25rem" }}><h3>Consulting</h3>
        <Field label="Navigation label">{(p) => <input {...p} placeholder="Consulting" value={s.consulting_label} onChange={(e) => set("consulting_label", e.target.value)} />}</Field>
        <Field label="Dropdown options" hint="One per line. Shown in “What do you need help with?”.">{(p) => <textarea {...p} placeholder="One topic per line" value={lines(s.consulting_topics)} onChange={(e) => set("consulting_topics", unlines(e.target.value))} />}</Field>
        <Field label="Enquiry destination email">{(p) => <input {...p} placeholder="enquiries@yourdomain.com" type="email" value={s.enquiry_email} onChange={(e) => set("enquiry_email", e.target.value)} />}</Field>
      </div>
      <div className="card stack" style={{ margin: "1.25rem 0" }}><h3>Podcast &amp; theme</h3>
        <Field label="YouTube channel URL">{(p) => <input {...p} placeholder="https://www.youtube.com/@yourchannel" value={s.youtube_channel_url} onChange={(e) => set("youtube_channel_url", e.target.value)} />}</Field>
        <Field label="Theme">{(p) => <select {...p} value={s.theme} onChange={(e) => set("theme", e.target.value as SiteSettings["theme"])}><option value="dark-gold">Editorial ink &amp; brass</option><option value="blue-white">Refined blue &amp; white</option></select>}</Field>
      </div>
      <button className="btn">Save settings</button>
    </form>
  );
}
