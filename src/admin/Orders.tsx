import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, type FulfilmentStatus } from "../api";
import { ErrorBox, Loading } from "../components/ui";
import { fmtDate, money, useAsync } from "../lib";
import { Badge, Head, downloadCsv, usePaged, Pager } from "./shared";

export default function Orders() {
  const { data, loading, error } = useAsync(() => api.adminOrders());
  const [status, setStatus] = useState(""); const [fmt, setFmt] = useState("");
  const rows = (data ?? []).filter((o) => (!status || o.fulfilment_status === status) && (!fmt || o.items.some((i) => i.format === fmt)));
  const pg = usePaged(rows, status + fmt);
  return (
    <>
      <Head title="Orders">
        <select className="input" style={{ width: "auto" }} aria-label="Format" value={fmt} onChange={(e) => setFmt(e.target.value)}><option value="">All formats</option><option value="ebook">E-copy</option><option value="hardcopy">Hard copy</option></select>
        <select className="input" style={{ width: "auto" }} aria-label="Fulfilment" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All fulfilment</option><option value="to_ship">To ship</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="n/a">N/A (e-copy)</option></select>
        <button className="btn ghost small" onClick={() => downloadCsv("orders.csv", rows.map((o) => ({ id: o.id, date: o.created_at, buyer: o.buyer_name, email: o.buyer_email, total: o.total, currency: o.currency, status: o.status, fulfilment: o.fulfilment_status })))}>Export CSV</button>
      </Head>
      {loading && <Loading />}{error && <ErrorBox message={error} />}
      {data && <><div className="table-wrap"><table>
        <thead><tr><th>Date</th><th>Buyer</th><th>Items</th><th>Total</th><th>Payment</th><th>Fulfilment</th><th></th></tr></thead>
        <tbody>{pg.items.map((o) => (
          <tr key={o.id}><td>{fmtDate(o.created_at)}</td><td>{o.buyer_name}<div className="muted">{o.buyer_email}</div></td>
            <td>{o.items.map((i) => `${i.title ?? i.book_id} (${i.format === "ebook" ? "e" : "hard"})`).join(", ")}</td>
            <td>{money(o.total, o.currency)}</td><td><Badge v={o.status} /></td><td><Badge v={o.fulfilment_status} /></td>
            <td><Link className="btn ghost small" to={`/admin/orders/${o.id}`}>Open</Link></td></tr>))}
          {!rows.length && <tr><td colSpan={7} className="muted">No orders match.</td></tr>}</tbody></table></div><Pager pg={pg} /></>}
    </>
  );
}

export function OrderDetail() {
  const { id = "" } = useParams();
  const { data: o, loading, error, setData } = useAsync(() => api.adminOrder(id), [id]);
  const [note, setNote] = useState<string | null>(null); const [msg, setMsg] = useState("");
  if (loading) return <Loading />;
  if (error || !o) return <ErrorBox message={error ?? "Not found"} />;
  const upd = async (p: { fulfilment_status?: FulfilmentStatus; tracking_note?: string }) => { setData(await api.updateOrder(o.id, p)); setMsg("Saved."); };
  const hard = o.items.some((i) => i.format === "hardcopy");
  return (
    <div className="stack" style={{ maxWidth: 720 }}>
      <Head title={`Order ${o.id}`}><Link to="/admin/orders" className="btn ghost small">← Orders</Link></Head>
      {msg && <div className="alert ok" role="status">{msg}</div>}
      <div className="card"><h3>Buyer</h3><p>{o.buyer_name}<br /><span className="muted">{o.buyer_email}</span></p>
        <h3>Items</h3>{o.items.map((i, n) => <div key={n}>{i.title ?? i.book_id} — {i.format === "ebook" ? "E-copy" : "Hard copy"} × {i.qty} · {money(i.unit_price, o.currency)}</div>)}
        <p style={{ marginTop: ".75rem" }}><strong>Total {money(o.total, o.currency)}</strong> · <Badge v={o.status} /><br /><span className="muted">Payment ref: {o.payment_ref}</span></p></div>
      {hard && o.shipping_address && <div className="card"><h3>Ship to</h3><p>{o.shipping_address.name}<br />{o.shipping_address.line1}{o.shipping_address.line2 && <>, {o.shipping_address.line2}</>}<br />{o.shipping_address.city} {o.shipping_address.postcode}<br />{o.shipping_address.country}</p>
        <div className="field"><label htmlFor="fs">Fulfilment status</label>
          <select id="fs" value={o.fulfilment_status} onChange={(e) => upd({ fulfilment_status: e.target.value as FulfilmentStatus })}><option value="to_ship">To ship</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option></select></div>
        <div className="field"><label htmlFor="tn">Tracking note</label><input id="tn" placeholder="e.g. Dispatched with DHL, tracking no. 123456" value={note ?? o.tracking_note ?? ""} onChange={(e) => setNote(e.target.value)} /></div>
        <button className="btn small" onClick={() => upd({ tracking_note: note ?? o.tracking_note ?? "" })}>Save note</button></div>}
      {o.items.some((i) => i.format === "ebook") && <button className="btn ghost" onClick={async () => { await api.resendDownload(o.id); setMsg(`Download link re-sent to ${o.buyer_email}.`); }}>Resend download link</button>}
    </div>
  );
}
