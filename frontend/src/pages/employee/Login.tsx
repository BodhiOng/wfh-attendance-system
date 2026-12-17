import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth.ts";
import { Alert } from "../../components/Alert.tsx";
import { Brand } from "../../components/Brand.tsx";
import { apiRequest, TOKEN_KEY } from "../../lib/api.ts";
import type { User } from "../../types.ts";

export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!identifier.trim() || !password) {
      setError("Enter your employee number or email and password.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await apiRequest<{ accessToken: string; user: User }>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ identifier: identifier.trim(), password }),
        },
      );
      localStorage.setItem(TOKEN_KEY, result.accessToken);
      login(result.user);
      navigate("/dashboard");
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Login failed.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-intro">
        <Brand />
        <p className="eyebrow">Workforce operations</p>
        <h1>Work better, together.</h1>
        <p className="intro-copy">
          Bring attendance, employee records, and workforce visibility together
          in one place.
        </p>
        <div className="intro-stat">
          <strong>01</strong>
          <span>Secure role-based access</span>
        </div>
        <div className="intro-stat">
          <strong>02</strong>
          <span>Connected workforce records</span>
        </div>
      </section>
      <section className="login-panel">
        <div className="mobile-brand">
          <Brand />
        </div>
        <p className="eyebrow">Welcome back</p>
        <h2>Sign in to Workforce Hub</h2>
        <p className="muted">Use your work credentials to continue.</p>
        <form onSubmit={submit} noValidate>
          <label htmlFor="identifier">Employee number or work email</label>
          <input
            id="identifier"
            autoComplete="username"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder="e.g. EMP-001 or you@company.com"
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
          />
          {error && <Alert>{error}</Alert>}
          <button className="primary-button" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}{" "}
            {!submitting && <span>→</span>}
          </button>
        </form>
      </section>
    </main>
  );
}
