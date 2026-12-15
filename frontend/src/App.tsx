import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type Role = 'EMPLOYEE' | 'HRD_ADMIN'
type User = { id: number; employeeNumber: string; fullName: string; email: string; department: string; role: Role }
type AuthResponse = { accessToken?: string; token?: string; user?: User }

const API_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1'
const TOKEN_KEY = 'wfh_access_token'

async function apiRequest<T>(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem(TOKEN_KEY)
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  })
  if (!response.ok) {
    let message = 'Something went wrong. Please try again.'
    try { const body = await response.json(); message = body.message ?? message } catch { /* generic message */ }
    throw new Error(Array.isArray(message) ? message.join(', ') : message)
  }
  return response.json() as Promise<T>
}

function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('')
    if (!identifier.trim() || !password) { setError('Enter your employee number or email and password.'); return }
    setIsSubmitting(true)
    try {
      const result = await apiRequest<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ identifier: identifier.trim(), password }) })
      const accessToken = result.accessToken ?? result.token
      if (!accessToken) throw new Error('The login response did not include an access token.')
      localStorage.setItem(TOKEN_KEY, accessToken)
      onLogin(result.user ?? await apiRequest<User>('/auth/me'))
    } catch (requestError) {
      setError(requestError instanceof TypeError ? 'Unable to connect to the server. Check that the backend is running.' : requestError instanceof Error ? requestError.message : 'Login failed. Please check your credentials.')
    } finally { setIsSubmitting(false) }
  }

  return <main className="auth-shell">
    <section className="auth-intro"><div className="brand-lockup" style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '56px' }}><div className="brand-mark">WFH</div><span>Workforce Hub</span></div><p className="eyebrow">Workforce operations</p><h1>Work better, together.</h1><p className="intro-copy">Bring attendance, employee records, and workforce visibility together in one place.</p><div className="intro-stat"><strong>01</strong><span>Secure role-based access</span></div><div className="intro-stat"><strong>02</strong><span>Connected workforce records</span></div></section>
    <section className="login-panel" aria-labelledby="login-title"><div className="mobile-brand"><div className="brand-mark">WFH</div><span>Workforce Hub</span></div><p className="eyebrow">Welcome back</p><h2 id="login-title">Sign in to Workforce Hub</h2><p className="muted">Use your work credentials to continue.</p>
      <form onSubmit={handleSubmit} noValidate><label htmlFor="identifier">Employee number or work email</label><input id="identifier" type="text" autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="e.g. EMP-001 or you@company.com" /><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in'}{!isSubmitting && <span aria-hidden="true">→</span>}</button></form>
    </section>
  </main>
}

function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const isAdmin = user.role === 'HRD_ADMIN'
  return <main className="dashboard-shell"><header className="topbar"><div className="topbar-brand"><div className="brand-mark small">WFH</div><span>Workforce Hub</span></div><div className="topbar-user"><div className="avatar">{user.fullName.charAt(0)}</div><div><strong>{user.fullName}</strong><small>{isAdmin ? 'HRD Administrator' : 'Employee'}</small></div><button className="text-button" onClick={onLogout}>Sign out</button></div></header><section className="dashboard-content"><p className="eyebrow">{isAdmin ? 'Administration' : 'Workforce operations'}</p><h1>Good morning, {user.fullName.split(' ')[0]}.</h1><p className="muted">Here’s your Workforce Hub overview for today.</p><div className="dashboard-grid"><article className="dashboard-card primary-card"><span className="card-icon">✓</span><p className="card-label">{isAdmin ? 'Attendance overview' : 'Today’s attendance'}</p><h2>{isAdmin ? 'Monitor your team' : 'Not recorded yet'}</h2><p>{isAdmin ? 'Review the latest workforce attendance submissions.' : 'Submit your proof of work when you are ready.'}</p><button className="primary-button compact">{isAdmin ? 'View attendance' : 'Record attendance'} <span>→</span></button></article><article className="dashboard-card"><p className="card-label">Your profile</p><h2>{user.employeeNumber}</h2><dl><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Department</dt><dd>{user.department || '—'}</dd></div><div><dt>Access</dt><dd>{isAdmin ? 'HRD Admin' : 'Employee'}</dd></div></dl></article>{isAdmin && <article className="dashboard-card admin-card"><p className="card-label">HRD tools</p><h2>Employee management</h2><p>Add, update, and review employee master data.</p><button className="secondary-button">Manage employees <span>→</span></button></article>}</div></section></main>
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)
  useEffect(() => { if (!localStorage.getItem(TOKEN_KEY)) { setCheckingSession(false); return } apiRequest<User>('/auth/me').then(setUser).catch(() => localStorage.removeItem(TOKEN_KEY)).finally(() => setCheckingSession(false)) }, [])
  function logout() { localStorage.removeItem(TOKEN_KEY); setUser(null) }
  if (checkingSession) return <div className="loading-screen">Loading your workspace…</div>
  return user ? <Dashboard user={user} onLogout={logout} /> : <Login onLogin={setUser} />
}

export default App
