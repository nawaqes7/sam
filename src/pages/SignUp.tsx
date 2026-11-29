import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Card, Field, Input, useToast } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Profile } from '@/lib/types'

export default function SignUp() {
  const [form, setForm] = useState({ display_name: '', username: '', email: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const nav = useNavigate()
  const { refresh } = useAuth()
  const { push } = useToast()

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true)
    try {
      await api.signUp(form as any); await refresh(); push('Welcome to Sam.'); nav('/dashboard')
    } catch (e: any) { setErr(e.message || 'Could not create the account.') } finally { setBusy(false) }
  }
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value })

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">A shelf, a profile, and a place to write.</p>
      </div>
      <Card className="p-6">
        <form onSubmit={submit}>
          <Field label="Display name" htmlFor="dn"><Input id="dn" required value={form.display_name} onChange={set('display_name')} placeholder="Meera Iyer" /></Field>
          <Field label="Username" htmlFor="un" hint="Letters, numbers, dashes."><Input id="un" required pattern="[a-zA-Z0-9_-]{3,30}" value={form.username} onChange={set('username')} placeholder="meera" /></Field>
          <Field label="Email" htmlFor="em"><Input id="em" type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></Field>
          <Field label="Password" htmlFor="pw" hint="At least 6 characters."><Input id="pw" type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={set('password')} /></Field>
          {err && <p className="mb-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">{err}</p>}
          <Button type="submit" className="w-full" loading={busy}>Create account</Button>
        </form>
        <p className="mt-4 text-center text-xs text-muted-foreground">Already have an account? <Link to="/signin" className="font-medium text-primary hover:underline">Sign in</Link></p>
      </Card>
      <p className="mt-4 text-center text-[11px] text-muted-foreground">By joining you agree to the community guidelines. Sample data is used in this build.</p>
    </div>
  )
}
