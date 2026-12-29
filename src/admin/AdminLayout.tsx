import { useEffect, useState, type ReactNode } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api";
import "../styles/admin.css";

export function useAdminAction() {
  const nav = useNavigate();
  // Any 401 from the API sends the user back to login ("signed-out handling").
  return (e: unknown) => { if ((e as { status?: number; message?: string }).status === 401 || (e as Error).message === "Not signed in") nav("/admin/login"); };
}

const I = (d: ReactNode) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const ICONS: Record<string, ReactNode> = {
  books: I(<><path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M5 17a3 3 0 0 1 3-3h10" /></>),
  orders: I(<><path d="M5 8h14l-1 12H6z" /><path d="M9 8a3 3 0 0 1 6 0" /></>),
  transactions: I(<><rect x="3" y="6" width="18" height="12" rx="3" /><path d="M3 10h18M7 15h3" /></>),
  enquiries: I(<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 8 8 6 8-6" /></>),
  podcast: I(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>),
  posts: I(<><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>),
  reviews: I(<><path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.8 5.4-.7z" /></>),
  endorsements: I(<><path d="M7 17c-2 0-3-1.3-3-3.5C4 10 6 8 9 7M16 17c-2 0-3-1.3-3-3.5 0-3.5 2-5.5 5-6.5" /></>),
  settings: I(<><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></>),
};
const LINKS: [string, string][] = [["books", "Books"], ["orders", "Orders"], ["transactions", "Transactions"], ["enquiries", "Enquiries"], ["podcast", "Podcast"], ["posts", "Blog"], ["reviews", "Reviews"], ["endorsements", "Endorsements"], ["settings", "Settings"]];

export function Mark() {
  return <span className="logo-tile" aria-hidden="true"><img src="/logo.png" alt="" /></span>;
}

export default function AdminLayout() {
  const nav = useNavigate();
  const [ok, setOk] = useState(false);
  useEffect(() => { document.documentElement.dataset.theme = "dark-gold"; api.adminOrders().then(() => setOk(true)).catch(() => nav("/admin/login")); }, [nav]);
  // Label every table cell with its column heading so tables can collapse into stacked cards on phones.
  useEffect(() => {
    const root = document.querySelector(".admin-main"); if (!root) return;
    const label = () => root.querySelectorAll("table").forEach((t) => {
      const heads = [...t.querySelectorAll("thead th")].map((h) => (h.textContent || "").trim());
      t.querySelectorAll("tbody tr").forEach((tr) => [...tr.children].forEach((c, i) => { if (heads[i] && c.getAttribute("data-label") !== heads[i]) c.setAttribute("data-label", heads[i]); }));
    });
    label(); const mo = new MutationObserver(label); mo.observe(root, { childList: true, subtree: true }); return () => mo.disconnect();
  }, [ok]);
  // keep the active section visible in the phone nav strip
  const loc = useLocation();
  useEffect(() => { document.querySelector(".admin-links a.active")?.scrollIntoView({ inline: "center", block: "nearest" }); }, [loc.pathname, ok]);
  if (!ok) return null;
  return (
    <div className="admin">
      <nav className="admin-side" aria-label="Dashboard">
        <span className="wordmark"><Mark /><span>Dashboard</span></span>
        <div className="admin-links">
          {LINKS.map(([p, l]) => <NavLink key={p} to={`/admin/${p}`}>{ICONS[p]}<span>{l}</span></NavLink>)}
        </div>
        <div className="admin-foot">
          <a href="#/">{I(<><path d="M7 17 17 7M9 7h8v8" /></>)}<span>View site</span></a>
          <a href="#/admin/login" onClick={() => api.logout()}>{I(<><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10" /></>)}<span>Sign out</span></a>
        </div>
      </nav>
      <div className="admin-main"><Outlet /></div>
    </div>
  );
}
