import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Scale } from "lucide-react";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../services/auth";

export default function PortalInvite() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { acceptInvite } = useAuth();
  const [invite, setInvite] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    authApi.getInvite(token)
      .then((r) => setInvite(r))
      .catch((err) => setLoadError(err.message));
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      await acceptInvite(token, password);
      navigate("/portal", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loadError) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="login-brand"><div className="brand-mark"><Scale size={20} /></div><div><div className="brand-name">LEX &amp; MARX</div><div className="brand-sub">CLIENT PORTAL</div></div></div>
          <h1>Invite link unavailable</h1>
          <p className="form-error" role="alert">{loadError}</p>
          <Link to="/login" className="link-green">Go to sign in</Link>
        </div>
      </div>
    );
  }

  if (!invite) {
    return <div className="boot"><Loader label="Checking your invite..." /></div>;
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand"><div className="brand-mark"><Scale size={20} /></div><div><div className="brand-name">LEX &amp; MARX</div><div className="brand-sub">CLIENT PORTAL</div></div></div>
        <h1>Activate your client portal</h1>
        <p className="muted" style={{ marginBottom: 12 }}>Welcome, <strong>{invite.clientName}</strong> ({invite.email})</p>
        <label>Set password (8+ characters)
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required autoFocus autoComplete="new-password" />
        </label>
        <label>Confirm password
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={8} required autoComplete="new-password" />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Button variant="primary" type="submit" disabled={busy}>{busy ? "Activating..." : "Set password & sign in"}</Button>
      </form>
    </div>
  );
}
