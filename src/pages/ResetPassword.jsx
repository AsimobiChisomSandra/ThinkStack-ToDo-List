import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import PasswordInput from '../components/PasswordInput'

export default function ResetPassword() {
  const { session, loading } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) return <p>Loading…</p>
  if (!session) {
    return (
      <main className="auth-card">
        <p role="alert" className="error">This reset link is invalid or has expired.</p>
        <Link to="/forgot-password">Request a new link</Link>
      </main>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('Password must be at least 8 characters.')
    if (password !== confirm) return setError('Passwords do not match.')
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) return setError(error.message)
    navigate('/', { replace: true })
  }

  return (
    <main className="auth-card">
      <h1>Choose a new password</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="password">New password</label>
        <PasswordInput id="password" autoComplete="new-password"
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <label htmlFor="confirm">Confirm password</label>
        <PasswordInput id="confirm" autoComplete="new-password"
          value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {error && <p role="alert" className="error">{error}</p>}
        <button disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
      </form>
    </main>
  )
}