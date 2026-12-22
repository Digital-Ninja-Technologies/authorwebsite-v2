import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, type Transaction } from "../api";
import { ErrorBox, Loading } from "../components/ui";
import { fmtDate, money, useAsync } from "../lib";
import { Badge, Head, downloadCsv, usePaged, Pager } from "./shared";

export default function Transactions() {
  const { data, loading, error } = useAsync(() => api.adminTransactions());
  const [status, setStatus] = useState(""); const [q, setQ] = useState(""); const [from, setFrom] = useState(""); const [to, setTo] = useState("");
  const [open, setOpen] = useState<Transaction | null>(null);
  const all = data ?? [];
  const rows = useMemo(() => all.filter((t) =>
    (!status || t.status === status) && (!from || t.created_at >= from) && (!to || t.created_at <= to) &&
    (!q.trim() || (t.payment_ref + t.buyer_name + t.buyer_email + t.order_id + t.description).toLowerCase().includes(q.toLowerCase()))), [all, status, q, from, to]);
  const cur = all[0]?.currency ?? "USD";
  const pg = usePaged(rows, status + q + from + to);
  const sum = (f: (t: Transaction) => boolean) => rows.filter(f).reduce((s, t) => s + t.amount, 0);
  const gross = sum((t) => t.status === "succeeded"); const refunded = sum((t) => t.status === "refunded");
  const count = (st: string) => rows.filter((t) => t.status === st).length;
  // revenue by day for the bar chart
  const byDay = useMemo(() => {
    const m = new Map<string, number>();
    rows.filter((t) => t.status === "succeeded").forEach((t) => m.set(t.created_at, (m.get(t.created_at) ?? 0) + t.amount));
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-14);
  }, [rows]);
  const max = Math.max(1, ...byDay.map(([, v]) => v));

  return (
    <>
      <Head title="Transactions">
        <button className="btn ghost small" onClick={() => downloadCsv("transactions.csv", rows.map((t) => ({ id: t.id, date: t.created_at, reference: t.payment_ref, order: t.order_id, buyer: t.buyer_name, email: t.buyer_email, description: t.description, amount: t.amount, currency: t.currency, status: t.status })))}>Export CSV</button>
      </Head>
      {loading && <Loading />}{error && <ErrorBox message={error} />}
      {data && (
        <>
          <div className="kpis">
            <div className="kpi"><span>Gross revenue</span><strong>{money(gross, cur)}</strong></div>
            <div className="kpi"><span>Net of refunds</span><strong>{money(gross - refunded, cur)}</strong></div>
            <div className="kpi"><span>Successful</span><strong>{count("succeeded")}</strong></div>
            <div className="kpi"><span>Refunded</span><strong>{count("refunded")}</strong></div>
            <div className="kpi"><span>Failed / pending</span><strong>{count("failed") + count("pending")}</strong></div>
          </div>

          {byDay.length > 0 && (
            <figure className="chart" aria-label="Revenue by day">
              <figcaption className="mono muted">Revenue by day</figcaption>
              <div className="chart__bars">{byDay.map(([d, v]) => (
                <div key={d} className="chart__col" title={`${fmtDate(d)}: ${money(v, cur)}`}><span style={{ height: `${(v / max) * 100}%` }} /><i>{d.slice(5)}</i></div>))}</div>
            </figure>
          )}

          <div className="row" style={{ margin: "1.5rem 0 1rem" }}>
            <input className="input" style={{ maxWidth: 260 }} type="search" placeholder="Search reference, buyer, email" aria-label="Search transactions" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="input" style={{ width: "auto" }} aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option value="succeeded">Succeeded</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option></select>
            <label className="row mono muted" style={{ gap: ".4rem" }}>From <input className="input" style={{ width: "auto" }} type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
            <label className="row mono muted" style={{ gap: ".4rem" }}>To <input className="input" style={{ width: "auto" }} type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
          </div>

          <div className="table-wrap"><table>
            <thead><tr><th>Date</th><th>Reference</th><th>Buyer</th><th>Description</th><th>Amount</th><th>Status</th><th></th></tr></thead>
            <tbody>{pg.items.map((t) => (
              <tr key={t.id}><td>{fmtDate(t.created_at)}</td><td><code>{t.payment_ref}</code></td><td>{t.buyer_name}<div className="muted">{t.buyer_email}</div></td>
                <td style={{ maxWidth: 280 }}>{t.description}</td><td><strong>{money(t.amount, t.currency)}</strong></td><td><Badge v={t.status} /></td>
                <td><button className="btn ghost small" onClick={() => setOpen(t)}>View</button></td></tr>))}
              {!rows.length && <tr><td colSpan={7} className="muted">No transactions match.</td></tr>}</tbody></table></div><Pager pg={pg} />
        </>
      )}
      {open && (
        <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label="Transaction"><div className="dialog" style={{ maxWidth: 520 }}>
          <h3>{money(open.amount, open.currency)} <Badge v={open.status} /></h3>
          <dl className="cred" style={{ margin: "1rem 0" }}>
            <dt>Reference</dt><dd><code>{open.payment_ref}</code></dd><dt>Date</dt><dd>{fmtDate(open.created_at)}</dd><dt>Method</dt><dd style={{ textTransform: "capitalize" }}>{open.method}</dd>
            <dt>Buyer</dt><dd>{open.buyer_name}<br /><a href={`mailto:${open.buyer_email}`}>{open.buyer_email}</a></dd><dt>For</dt><dd>{open.description}</dd>
          </dl>
          <div className="row"><Link to={`/admin/orders/${open.order_id}`} className="btn small">Open order</Link><button className="btn ghost small" onClick={() => setOpen(null)}>Close</button></div>
          <p className="muted" style={{ fontSize: ".8rem" }}>Refunds are issued in Stripe; this list reflects them once the webhook updates the order.</p>
        </div></div>
      )}
    </>
  );
}
