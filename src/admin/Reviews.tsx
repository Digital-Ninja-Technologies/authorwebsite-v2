import { useState } from "react";
import { api, type Review } from "../api";
import { ErrorBox, Loading, Confirm } from "../components/ui";
import { fmtDate, useAsync } from "../lib";
import { Badge, Head, Pager, usePaged } from "./shared";

const stars = (n: number) => <span className="admin-stars" aria-label={`${n} out of 5`}>{"★".repeat(n)}<i>{"★".repeat(5 - n)}</i></span>;

export default function AdminReviews() {
  const { data, loading, error, setData } = useAsync(() => api.adminReviews());
  const { data: books } = useAsync(() => api.adminBooks());
  const [filter, setFilter] = useState(""); const [del, setDel] = useState<Review | null>(null);
  const title = (id: string) => books?.find((b) => b.id === id)?.title ?? "Unknown book";
  const rows = (data ?? []).filter((r) => !filter || r.status === filter);
  const pg = usePaged(rows, filter);
  const pending = (data ?? []).filter((r) => r.status === "pending").length;
  const set = async (r: Review, status: Review["status"]) => { const s = await api.setReviewStatus(r.id, status); setData(data!.map((x) => (x.id === r.id ? s : x))); };
  return (
    <>
      <Head title="Reviews">
        <select className="input" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          <option value="">All reviews</option><option value="pending">Pending{pending ? ` (${pending})` : ""}</option><option value="approved">Approved</option>
        </select>
      </Head>
      {loading && <Loading />}{error && <ErrorBox message={error} />}
      {data && <><div className="table-wrap"><table><thead><tr><th>Date</th><th>Book</th><th>Reviewer</th><th>Rating</th><th>Review</th><th>Status</th><th></th></tr></thead>
        <tbody>{pg.items.map((r) => <tr key={r.id}><td>{fmtDate(r.created_at)}</td><td>{title(r.book_id)}</td><td>{r.reviewer_name}</td><td>{stars(r.rating)}</td>
          <td style={{ maxWidth: 340, whiteSpace: "normal" }}>{r.title && <strong>{r.title}</strong>}<span>{r.comment}</span></td><td><Badge v={r.status} /></td>
          <td className="row">{r.status === "pending"
            ? <button className="btn small" onClick={() => set(r, "approved")}>Approve</button>
            : <button className="btn ghost small" onClick={() => set(r, "pending")}>Unapprove</button>}
            <button className="btn danger small" onClick={() => setDel(r)}>Delete</button></td></tr>)}
          {!rows.length && <tr><td colSpan={7} className="muted">No reviews{filter ? " match" : " yet"}.</td></tr>}</tbody></table></div><Pager pg={pg} /></>}
      {del && <Confirm title="Delete review?" body={`The review by ${del.reviewer_name} will be removed permanently.`} onCancel={() => setDel(null)}
        onConfirm={async () => { await api.deleteReview(del.id); setData(data!.filter((x) => x.id !== del.id)); setDel(null); }} />}
    </>
  );
}
