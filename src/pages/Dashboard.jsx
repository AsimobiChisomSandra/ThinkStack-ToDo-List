import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  return (
    <main style={{ padding: 24 }}>
      <h1>Dashboard</h1>
      <p>Signed in as {user.email}</p>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
    </main>
  )
}