import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Scale } from "lucide-react";
import Button from "../components/common/Button";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../services/auth";

export default function Register() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={user.role === "Client" ? "/portal" : "/"} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      await authApi.register(name.trim(), email.trim(), password);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="login-brand"><div className="brand-mark"><Scale size={20} /></div><div><div className="brand-name">LEX &amp; MARX</div><div className="brand-sub">ADVOCATES &amp; LEGAL CONSULTANTS</div></div></div>
          <h1>Account pending approval</h1>
          <p className="muted" style={{ marginBottom: 16 }}>Your account has been created and is waiting for an administrator to approve it and assign your role.</p>
          <Link to="/login" className="link-green">Back to sign in</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand"><div className="brand-mark"><Scale size={20} /></div><div><div className="brand-name">LEX &amp; MARX</div><div className="brand-sub">ADVOCATES &amp; LEGAL CONSULTANTS</div></div></div>
        <h1>Create an account</h1>
        <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} required autoFocus /></label>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></label>
        <label>Password (8+ characters)<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required autoComplete="new-password" /></label>
        <label>Confirm password<input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={8} required autoComplete="new-password" /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Button variant="primary" type="submit" disabled={busy}>{busy ? "Creating..." : "Create account"}</Button>
        <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>Already have an account? <Link to="/login" className="link-green">Sign in</Link></p>
      </form>
    </div>
  );
}
