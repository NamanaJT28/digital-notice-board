import { useState } from "react";
import PasswordInput from "../components/PasswordInput.jsx";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errMsg } from "../api";
import AuthShell from "../components/AuthShell.jsx";

const HOME = { student: "/student", teacher: "/teacher", hod: "/hod", principal: "/principal", admin: "/admin" };

// One login for everyone. The server finds the person's role from their account,
// and the app opens only the portal that belongs to that role.
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(email, password); // no role is sent
      navigate(HOME[user.role]);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <form className="auth-form" onSubmit={submit}>
        <h1>Welcome back</h1>
        <p className="muted">Log in with your email and password.</p>

        {error && <p className="error">{error}</p>}
        <label>Email
          <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </label>
        <label>Password
          <PasswordInput required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
        <p className="auth-alt muted">New student? <Link to="/register">Register here</Link></p>
        <p className="auth-alt muted">Teachers and HODs: your account is created by the Principal/Admin.</p>
      </form>
    </AuthShell>
  );
}
