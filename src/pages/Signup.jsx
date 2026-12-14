import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import PasswordInput from '../components/PasswordInput'

export default function Signup() {
  const { session, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && session) return <Navigate to="/" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    if (!email.trim() || !password || !confirm) {
      return setError('Please fill in every field.')
    }
    if (password.length < 8) {
      return setError('Password must be at least 8 characters.')
    }
    if (password !== confirm) {
      return setError('Passwords do not match.')
    }
    setBusy(true)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    })
    setBusy(false)
    if (error) {
      return setError(
        /already registered/i.test(error.message)
          ? 'An account with this email already exists. Try logging in.'
          : error.message
      )
    }
    if (data.user && data.user.identities?.length === 0) {
      return setError('An account with this email already exists. Try logging in.')
    }
    if (!data.session) {
      setInfo('Account created. Check your email to confirm it, then log in.')
    }
  }

  return (
    <main className="auth-card">
      <h1>Create your account</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <PasswordInput id="password" autoComplete="new-password"
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <label htmlFor="confirm">Confirm password</label>
        <PasswordInput id="confirm" autoComplete="new-password"
          value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {error && <p role="alert" className="error">{error}</p>}
        {info && <p role="status">{info}</p>}
        <button disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
      </form>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </main>
  )
}