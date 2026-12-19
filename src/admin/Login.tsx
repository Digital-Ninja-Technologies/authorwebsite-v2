import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { ErrorBox, Field } from "../components/ui";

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
    <div className="login"><form className="card" onSubmit={submit}>
      <h1 style={{ fontSize: "1.8rem" }}>Sign in</h1>
      {err && <ErrorBox message={err} />}
      <Field label="Email">{(p) => <input {...p} type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
      <Field label="Password" hint={import.meta.env.VITE_API_MODE !== "live" ? "Mock mode: any email and a password of 4+ characters." : undefined}>
        {(p) => <input {...p} type="password" required autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />}
      </Field>
      <button className="btn" disabled={busy} style={{ width: "100%" }}>{busy ? "Signing in…" : "Sign in"}</button>
    </form></div>
  );
}
