import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Scale } from "lucide-react";
import Button from "../components/common/Button";
import { authApi } from "../services/auth";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand"><div className="brand-mark"><Scale size={20} /></div><div><div className="brand-name">LEX &amp; MARX</div><div className="brand-sub">ADVOCATES &amp; LEGAL CONSULTANTS</div></div></div>
        <h1>Choose a new password</h1>
        {done ? (
          <>
            <p className="muted" style={{ marginBottom: 14 }}>Your password has been updated. You can now sign in.</p>
            <Link to="/login" className="link-green">Go to sign in</Link>
          </>
        ) : (
          <>
            <label>New password (8+ characters)<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required autoFocus /></label>
            <label>Confirm password<input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={8} required /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <Button variant="primary" type="submit" disabled={busy || !token}>{busy ? "Updating..." : "Reset password"}</Button>
          </>
        )}
      </form>
    </div>
  );
}
