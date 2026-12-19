import { useRef, type ReactNode } from "react";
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
