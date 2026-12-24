import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { ErrorBox, Field } from "../components/ui";
import { Mark } from "./AdminLayout";
import "../styles/admin.css";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { document.documentElement.dataset.theme = "dark-gold"; document.title = "Sign in"; }, []);
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try { await api.login(email, pw); nav("/admin/books"); }
    catch (x) { setErr((x as Error).message || "Could not sign in."); }
    finally { setBusy(false); }
  }
  return (
    <div className="login">
      <aside className="login__art" aria-hidden="true">
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
          <g fill="none" stroke="rgba(247,246,242,.22)" strokeWidth="1.2"><path d="M40 240 120 160 190 200 270 110 360 140" /><path d="M120 160 150 60 270 110" /><path d="M190 200 260 250 360 140" /><path d="M40 240 90 280M150 60 60 90" /></g>
          <path d="M190 200 270 110 360 140" fill="none" stroke="#FF4A1C" strokeWidth="2.4" strokeLinecap="round" />
          {[[40, 240, 5], [120, 160, 6], [150, 60, 4], [190, 200, 7, 1], [270, 110, 8, 1], [260, 250, 4], [360, 140, 6, 1], [60, 90, 3], [90, 280, 3]].map(([x, y, r, hot], i) => <circle key={i} cx={x} cy={y} r={r} fill={hot ? "#FF4A1C" : "#F7F6F2"} />)}
        </svg>
        <h2>Know who you<br />depend on.</h2>
      </aside>
      <form className="login__card" onSubmit={submit}>
        <Mark />
        <h1>Welcome back</h1>
        <p className="muted">Sign in to manage books, orders, the podcast and the blog.</p>
        {err && <ErrorBox message={err} />}
        <Field label="Email">{(p) => <input {...p} placeholder="you@example.com" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
        <Field label="Password" hint={import.meta.env.VITE_API_MODE !== "live" ? "Mock mode: any email and a password of 4+ characters." : undefined}>
          {(p) => <input {...p} type="password" placeholder="Your password" required autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />}
        </Field>
        <button className="btn" disabled={busy} style={{ width: "100%" }}>{busy ? "Signing in…" : "Sign in"}</button>
        <a href="#/" className="login__back">← Back to the website</a>
      </form>
    </div>
  );
}
