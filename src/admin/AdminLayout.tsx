import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { api } from "../api";

export function useAdminAction() {
  const nav = useNavigate();
  // Any 401 from the API sends the user back to login ("signed-out handling").
  return (e: unknown) => { if ((e as { status?: number; message?: string }).status === 401 || (e as Error).message === "Not signed in") nav("/admin/login"); };
}

export default function AdminLayout() {
  const nav = useNavigate();
  const [ok, setOk] = useState(false);
  useEffect(() => { document.documentElement.dataset.theme = "dark-gold"; api.adminOrders().then(() => setOk(true)).catch(() => nav("/admin/login")); }, [nav]);
  if (!ok) return null;
  const links = [["books", "Books"], ["orders", "Orders"], ["transactions", "Transactions"], ["enquiries", "Enquiries"], ["podcast", "Podcast"], ["posts", "Blog"], ["endorsements", "Endorsements"], ["settings", "Settings"]];
  return (
    <div className="admin">
      <nav className="admin-side" aria-label="Dashboard">
        <span className="wordmark"><span>TPRM<small>Dashboard</small></span></span>
        {links.map(([p, l]) => <NavLink key={p} to={`/admin/${p}`}>{l}</NavLink>)}
        <a href="#/" style={{ marginTop: "1.5rem" }}>View site ↗</a>
        <a href="#/admin/login" onClick={() => api.logout()}>Sign out</a>
      </nav>
      <div className="admin-main"><Outlet /></div>
    </div>
  );
}
