import { useState } from 'react'
import { Button, Card, Field, Input, PageHeader, Textarea, useToast } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'

export default function Feedback() {
  const { user } = useAuth()
  const { push } = useToast()
  const [form, setForm] = useState({ subject: '', message: '', email: user ? '' : '' })
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true)
    try { await api.sendFeedback(form); setDone(true); push('شكرًا لك، وصلت ملاحظاتك.'); setForm({ subject: '', message: '', email: '' }) }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader eyebrow="تواصل معنا" title="الآراء والملاحظات" description="أبلغنا عن الأخطاء أو الميزات الناقصة، أو اقترح كتابًا لإضافته." />
      <Card className="p-6">
        {done && <p className="mb-4 rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">حُفظت ملاحظاتك. سيراجعها المشرفون في لوحة الإدارة.</p>}
        <form onSubmit={submit}>
          <Field label="الموضوع" htmlFor="s"><Input id="s" required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} /></Field>
          {!user && <Field label="بريدك الإلكتروني" htmlFor="e" hint="اختياري — أضفه إذا رغبت في تلقي رد."><Input id="e" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></Field>}
          <Field label="الرسالة" htmlFor="m"><Textarea id="m" required className="min-h-[140px]" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></Field>
          <Button type="submit" loading={busy}>إرسال الملاحظات</Button>
        </form>
      </Card>
    </div>
  )
}
