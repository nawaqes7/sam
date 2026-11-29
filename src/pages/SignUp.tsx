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
      await api.signUp(form as any); await refresh(); push('مرحبًا بك في Sam.'); nav('/dashboard')
    } catch (e: any) { setErr(e.message || 'تعذّر إنشاء الحساب.') } finally { setBusy(false) }
  }
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value })

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl">أنشئ حسابك</h1>
        <p className="mt-1 text-sm text-muted-foreground">رفّ كتب وملف شخصي ومساحة للكتابة.</p>
      </div>
      <Card className="p-6">
        <form onSubmit={submit}>
          <Field label="الاسم الظاهر" htmlFor="dn"><Input id="dn" required value={form.display_name} onChange={set('display_name')} placeholder="ميرا آير" /></Field>
          <Field label="اسم المستخدم" htmlFor="un" hint="حروف وأرقام وشرطات فقط."><Input id="un" required pattern="[a-zA-Z0-9_-]{3,30}" value={form.username} onChange={set('username')} placeholder="meera" /></Field>
          <Field label="البريد الإلكتروني" htmlFor="em"><Input id="em" type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></Field>
          <Field label="كلمة المرور" htmlFor="pw" hint="6 أحرف على الأقل."><Input id="pw" type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={set('password')} /></Field>
          {err && <p className="mb-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">{err}</p>}
          <Button type="submit" className="w-full" loading={busy}>إنشاء الحساب</Button>
        </form>
        <p className="mt-4 text-center text-xs text-muted-foreground">هل لديك حساب بالفعل؟ <Link to="/signin" className="font-medium text-primary hover:underline">سجّل الدخول</Link></p>
      </Card>
      <p className="mt-4 text-center text-[11px] text-muted-foreground">بانضمامك، فإنك توافق على إرشادات المجتمع. يستخدم هذا الإصدار بيانات تجريبية.</p>
    </div>
  )
}
