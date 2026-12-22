import { useEffect, useRef, useState, type ReactNode } from "react";
import { api } from "../api";

export const Head = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="admin-head"><h1>{title}</h1><div className="row">{children}</div></div>
);
export const Badge = ({ v }: { v: string }) => <span className={`badge ${v}`}>{v.replace("_", " ")}</span>;

export function downloadCsv(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = name; a.click();
}

export function UploadButton({ label, accept, onDone }: { label: string; accept: string; onDone: (url: string, name: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={ref} type="file" accept={accept} hidden onChange={async (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        const { url } = await api.upload(f); onDone(url, f.name); e.target.value = "";
      }} />
      <button type="button" className="btn ghost small" onClick={() => ref.current?.click()}>{label}</button>
    </>
  );
}

/* ---- Pagination: usePaged(rows) slices a list, <Pager pg={pg} /> renders the controls ---- */
const SIZES = [10, 25, 50];
export function usePaged<T>(rows: T[], resetKey = "") {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(SIZES[0]);
  useEffect(() => { setPage(1); }, [resetKey, size]);
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const cur = Math.min(page, pages);
  return { items: rows.slice((cur - 1) * size, cur * size), page: cur, pages, size, total, setPage, setSize };
}
export type Paged = ReturnType<typeof usePaged>;

function pageList(cur: number, pages: number): (number | "…")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const out: (number | "…")[] = [1];
  if (cur > 3) out.push("…");
  for (let i = Math.max(2, cur - 1); i <= Math.min(pages - 1, cur + 1); i++) out.push(i);
  if (cur < pages - 2) out.push("…");
  out.push(pages);
  return out;
}

export function Pager({ pg }: { pg: Paged }) {
  if (pg.total <= SIZES[0]) return null;
  const from = (pg.page - 1) * pg.size + 1, to = Math.min(pg.total, pg.page * pg.size);
  return (
    <nav className="admin-pager" aria-label="Pagination">
      <p className="admin-pager__info">Showing <b>{from}–{to}</b> of <b>{pg.total}</b></p>
      <div className="admin-pager__nav">
        <button type="button" className="admin-pager__btn" disabled={pg.page <= 1} onClick={() => pg.setPage(pg.page - 1)} aria-label="Previous page">‹</button>
        {pageList(pg.page, pg.pages).map((n, i) => n === "…"
          ? <span key={`e${i}`} className="admin-pager__gap">…</span>
          : <button type="button" key={n} className={`admin-pager__btn${n === pg.page ? " on" : ""}`} onClick={() => pg.setPage(n)} aria-label={`Page ${n}`} aria-current={n === pg.page ? "page" : undefined}>{n}</button>)}
        <button type="button" className="admin-pager__btn" disabled={pg.page >= pg.pages} onClick={() => pg.setPage(pg.page + 1)} aria-label="Next page">›</button>
      </div>
      <label className="admin-pager__size">Rows
        <select value={pg.size} onChange={(e) => pg.setSize(+e.target.value)}>{SIZES.map((n) => <option key={n} value={n}>{n}</option>)}</select>
      </label>
    </nav>
  );
}
