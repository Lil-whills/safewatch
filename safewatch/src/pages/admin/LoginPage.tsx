import { useState, type FormEvent } from 'react'
import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { authenticateAdmin, isAdminAuthenticated } from '../../services/auth'
import { ADMIN_EMAIL, ADMIN_PASSWORD, DISCLAIMER } from '../../constants'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  if (isAdminAuthenticated()) return <Navigate to="/admin/dashboard" replace />
  function login(event: FormEvent) {
    event.preventDefault()
    if (!authenticateAdmin(email, password)) { setError('Email or password is incorrect. Use the demo credentials shown below.'); return }
    navigate('/admin/dashboard', { replace: true })
  }
  return <main className="login-page"><Link to="/" className="login-back"><ArrowLeft size={16} />Back to SafeWatch</Link><section className="login-card"><div className="login-brand"><span className="brand-mark"><ShieldCheck size={22} /></span><span><strong>SafeWatch</strong><small>ADMIN PORTAL</small></span></div><span className="login-lock"><LockKeyhole size={21} /></span><h1>Administrator sign in</h1><p>Access the demonstration report review workspace.</p><form onSubmit={login}><label className="field">Email address<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></label><label className="field">Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" /></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button button-primary login-submit">Sign in</button></form><div className="demo-credentials"><strong>Demo credentials</strong><span>Email: {ADMIN_EMAIL}</span><span>Password: {ADMIN_PASSWORD}</span></div><p className="login-disclaimer">{DISCLAIMER} Authentication here is simulated and is not production security.</p></section><span className="login-footer">SafeWatch Admin · Browser-only prototype</span></main>
}
