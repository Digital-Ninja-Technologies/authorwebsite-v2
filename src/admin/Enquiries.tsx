import { useState } from "react";
import { api, type Enquiry } from "../api";
import { ErrorBox, Loading } from "../components/ui";
import { fmtDate, useAsync } from "../lib";
import { Badge, Head, downloadCsv, usePaged, Pager } from "./shared";

export default function Enquiries() {
  const { data, loading, error, setData } = useAsync(() => api.adminEnquiries());
  const pg = usePaged(data ?? []);
  const [open, setOpen] = useState<Enquiry | null>(null);
  const mark = async (q: Enquiry) => { const u = await api.updateEnquiry(q.id, { status: "handled" }); setData(data!.map((x) => (x.id === q.id ? u : x))); setOpen(u); };
  return (
    <>
      <Head title="Enquiries"><button className="btn ghost small" onClick={() => downloadCsv("enquiries.csv", (data ?? []) as unknown as Record<string, unknown>[])}>Export CSV</button></Head>
      {loading && <Loading />}{error && <ErrorBox message={error} />}
      {data && <><div className="table-wrap"><table>
        <thead><tr><th>Date</th><th>Name</th><th>Organisation</th><th>Topic</th><th>Status</th><th></th></tr></thead>
        <tbody>{pg.items.map((q) => <tr key={q.id}><td>{fmtDate(q.created_at)}</td><td>{q.name}<div className="muted">{q.role}</div></td><td>{q.organisation}</td><td>{q.topic}</td><td><Badge v={q.status} /></td>
          <td><button className="btn ghost small" onClick={() => setOpen(q)}>View</button></td></tr>)}
          {!data.length && <tr><td colSpan={6} className="muted">No enquiries yet.</td></tr>}</tbody></table></div><Pager pg={pg} /></>}
      {open && <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label="Enquiry"><div className="dialog stack" style={{ maxWidth: 560 }}>
        <h3>{open.name}</h3>
        <p className="muted">{open.role}, {open.organisation}<br /><a href={`mailto:${open.email}`}>{open.email}</a> · {fmtDate(open.created_at)}</p>
        <p><strong>{open.topic}</strong></p><p>{open.message || <span className="muted">No message.</span>}</p>
        <div className="row">{open.status === "new" && <button className="btn" onClick={() => mark(open)}>Mark as handled</button>}<button className="btn ghost" onClick={() => setOpen(null)}>Close</button></div>
      </div></div>}
    </>
  );
}
