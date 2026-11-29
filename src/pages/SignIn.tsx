import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen } from 'lucide-react'
import { Button, Card, Field, Input, useToast } from '@/components/ui'
import { api, backendMode } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'

export default function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const nav = useNavigate()
  const { refresh } = useAuth()
  const { push } = useToast()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setErr(''); setBusy(true)
    try { await api.signIn(email, password); await refresh(); push('تم تسجيل الدخول.'); nav('/dashboard') }
    catch (e: any) { setErr(e.message || 'تعذّر تسجيل الدخول.') } finally { setBusy(false) }
  }
  function demo() { setEmail('meera@sam.local'); setPassword('demo1234') }

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="mb-6 text-center">
        <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-md bg-primary text-primary-foreground"><BookOpen className="h-5 w-5" /></span>
        <h1 className="text-2xl">مرحبًا بعودتك</h1>
        <p className="mt-1 text-sm text-muted-foreground">سجّل الدخول للوصول إلى رفّك ومجموعاتك.</p>
      </div>
      <Card className="p-6">
        <form onSubmit={submit}>
          <Field label="البريد الإلكتروني" htmlFor="email"><Input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></Field>
          <Field label="كلمة المرور" htmlFor="password"><Input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></Field>
          {err && <p className="mb-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">{err}</p>}
          <Button type="submit" className="w-full" loading={busy}>تسجيل الدخول</Button>
        </form>
        <div className="mt-4 flex items-center justify-between text-xs">
          <Link to="/reset-password" className="text-muted-foreground hover:text-primary">هل نسيت كلمة المرور؟</Link>
          <Link to="/signup" className="font-medium text-primary hover:underline">إنشاء حساب</Link>
        </div>
        {backendMode === 'mock' && (
          <div className="mt-5 rounded-md border border-dashed border-border bg-secondary/40 p-3 text-xs">
            <p className="font-medium">حسابات تجريبية (خادم محلي)</p>
            <p className="mt-1 text-muted-foreground">يمكنك استخدام أي حساب قارئ تجريبي، مثل <code dir="ltr">meera@sam.local</code> وكلمة المرور <code dir="ltr">demo1234</code>.</p>
            <Button size="sm" variant="outline" className="mt-2" onClick={demo}>ملء بيانات الدخول التجريبية</Button>
          </div>
        )}
      </Card>
    </div>
  )
}
