import { useState, type FormEvent } from "react";
import { useOutletContext } from "react-router-dom";
import { api, type SiteSettings } from "../api";
import { ErrorBox, Field } from "../components/ui";
import { Arrow } from "../site/ui";
import { Seo } from "../components/Seo";
import { isEmail } from "../lib";
import { track } from "../analytics";
import { Split } from "../site/Split";

const empty = { name: "", email: "", organisation: "", role: "", topic: "", message: "" };

export default function Consulting() {
  const { site } = useOutletContext<{ site: SiteSettings | null }>();
  const [f, setF] = useState(empty);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false); const [fail, setFail] = useState(""); const [done, setDone] = useState(false);
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault(); setFail("");
    const er: Record<string, string> = {};
    if (!f.name.trim()) er.name = "Enter your name.";
    if (!isEmail(f.email)) er.email = "Enter a valid email address.";
    if (!f.organisation.trim()) er.organisation = "Enter your organisation.";
    if (!f.role.trim()) er.role = "Enter your role.";
    if (!f.topic) er.topic = "Choose what you need help with.";
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try { await api.createEnquiry(f); track("enquiry_submitted", { topic: f.topic }); setDone(true); }
    catch (x) { setFail((x as Error).message || "We could not send your enquiry. Please try again."); }
    finally { setBusy(false); }
  }

  const label = site?.consulting_label ?? "Consulting";
  return (
    <section className="v-wrap v-page">
      <Seo title={label} description="Send a consulting enquiry on third-party risk management." />
      <div className="v-cn" style={{ marginTop: "1rem" }}>
        <div className="v-cn__l">
          <p className="v-tag"><i />{label}</p>
          <Split as="h1" className="v-h1" style={{ fontSize: "clamp(3rem,7vw,6rem)" }} text="Let’s Talk" />
          <p className="v-lead">Tell me a little about what you need. It takes about a minute, and I reply personally, usually within a few working days.</p>
          {site && site.consulting_topics.length > 0 && (
            <ul className="v-svc" aria-label="Areas of work">{site.consulting_topics.map((t) => <li key={t}><span>{t}</span></li>)}</ul>
          )}
        </div>
        <div className="v-card">
          {done ? (
            <div className="alert ok" role="status" style={{ marginBottom: 0 }}>
              <strong>Thank you, your enquiry has been sent.</strong>
              <p style={{ margin: ".5rem 0 0" }}>What happens next: you will receive a confirmation, and I will reply personally, usually within a few working days.</p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              {fail && <ErrorBox message={fail} />}
              <div className="form-grid">
                <Field label="Name" error={errs.name}>{(p) => <input {...p} placeholder="Your full name" value={f.name} onChange={set("name")} autoComplete="name" />}</Field>
                <Field label="Email" error={errs.email}>{(p) => <input {...p} placeholder="you@company.com" type="email" value={f.email} onChange={set("email")} autoComplete="email" />}</Field>
                <Field label="Organisation" error={errs.organisation}>{(p) => <input {...p} placeholder="Your company" value={f.organisation} onChange={set("organisation")} autoComplete="organization" />}</Field>
                <Field label="Role" error={errs.role}>{(p) => <input {...p} placeholder="e.g. Head of Vendor Risk" value={f.role} onChange={set("role")} autoComplete="organization-title" />}</Field>
              </div>
              <Field label="What do you need help with?" error={errs.topic}>
                {(p) => <select {...p} value={f.topic} onChange={set("topic")}><option value="">Select…</option>{site?.consulting_topics.map((t) => <option key={t}>{t}</option>)}</select>}
              </Field>
              <Field label="Message (optional)">{(p) => <textarea {...p} placeholder="Tell us a little about what you need…" value={f.message} onChange={set("message")} />}</Field>
              <button className="v-btn v-btn--signal v-btn--lg v-btn--block" disabled={busy}>{busy ? "Sending…" : <>Send enquiry <Arrow /></>}</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
