import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, Field, Input, useToast } from '@/components/ui'
import { api } from '@/lib/api'

export default function ResetPassword() {
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const { push } = useToast()
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setMsg(''); setBusy(true)
    try { const m = await api.resetPassword(email); setMsg(String(m)); push('تم إرسال الطلب.') }
    catch (e: any) { setErr(e.message) } finally { setBusy(false) }
  }
  return (
    <div className="mx-auto max-w-md py-10">
      <h1 className="text-2xl">إعادة تعيين كلمة المرور</h1>
      <p className="mt-1 text-sm text-muted-foreground">سنرسل رابط إعادة التعيين إذا كان لهذا البريد حساب.</p>
      <Card className="mt-5 p-6">
        <form onSubmit={submit}>
          <Field label="البريد الإلكتروني" htmlFor="em"><Input id="em" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></Field>
          {msg && <p className="mb-3 rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">{msg}</p>}
          {err && <p className="mb-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">{err}</p>}
          <Button type="submit" className="w-full" loading={busy}>إرسال رابط إعادة التعيين</Button>
        </form>
        <p className="mt-4 text-center text-xs"><Link to="/signin" className="text-primary hover:underline">العودة إلى تسجيل الدخول</Link></p>
      </Card>
    </div>
  )
}
