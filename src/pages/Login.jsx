import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Scale } from "lucide-react";
import Button from "../components/common/Button";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const targetFor = (u) => {
    const from = location.state?.from;
    if (u.role === "Client") return from?.startsWith("/portal") ? from : "/portal";
    return from && !from.startsWith("/portal") ? from : "/";
  };

  if (user) return <Navigate to={targetFor(user)} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { const signedIn = await login(email.trim(), password); navigate(targetFor(signedIn), { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand"><div className="brand-mark"><Scale size={20} /></div><div><div className="brand-name">LEX &amp; MARX</div><div className="brand-sub">ADVOCATES &amp; LEGAL CONSULTANTS</div></div></div>
        <h1>Sign in to your case desk</h1>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus autoComplete="username" /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Button variant="primary" type="submit" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</Button>
        <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>
          <Link to="/forgot-password" className="link-green">Forgot password?</Link> · <Link to="/register" className="link-green">Create account</Link>
        </p>
      </form>
    </div>
  );
}
