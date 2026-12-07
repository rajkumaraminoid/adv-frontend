import { useState } from "react";
import { Link } from "react-router-dom";
import { Scale } from "lucide-react";
import Button from "../components/common/Button";
import { authApi } from "../services/auth";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const res = await authApi.forgotPassword(email.trim());
      setResult(res);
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
        <h1>Reset your password</h1>
        {result ? (
          <>
            <p className="muted" style={{ marginBottom: 14 }}>{result.message}</p>
            <Link to="/login" className="link-green">Back to sign in</Link>
          </>
        ) : (
          <>
            <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <Button variant="primary" type="submit" disabled={busy}>{busy ? "Sending..." : "Send reset link"}</Button>
            <p className="muted" style={{ marginTop: 14, textAlign: "center" }}><Link to="/login" className="link-green">Back to sign in</Link></p>
          </>
        )}
      </form>
    </div>
  );
}
