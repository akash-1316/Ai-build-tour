
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, Mail, ArrowRight } from "lucide-react";
import api from "../services/api";
import "../styles/admin.css";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/auth/login", {
        email: email.trim(),
        password
      });

      const user = response.data.user;

      if (!user || user.role !== "admin") {
        await api.post("/api/auth/logout");
        setError("Access denied. Administrator account required.");
        return;
      }

      navigate("/admin", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to log in. Check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">

        <div className="admin-login-logo">
          <ShieldCheck size={30} />
        </div>

        <p className="admin-brand">AI BUILD TOUR 2K27</p>

        <h1>Admin Portal</h1>

        <p className="admin-subtitle">
          Welcome back. Sign in to manage your event.
        </p>

        <form onSubmit={handleLogin}>

          <label>Email Address</label>

          <div className="admin-input-box">
            <Mail size={18} />
            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <label>Password</label>

          <div className="admin-input-box">
            <Lock size={18} />
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div className="admin-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="admin-login-button"
          >
            {loading ? "Signing in..." : "Sign In to Admin Portal"}
            {!loading && <ArrowRight size={18} />}
          </button>

        </form>

        <div className="admin-login-bottom">
          <Lock size={13} />
          Restricted access · Authorized administrators only
        </div>

      </div>
    </main>
  );
}
