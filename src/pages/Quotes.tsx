import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Quote as Qi, Plus, Trash2 } from 'lucide-react'
import { Button, Card, Field, Input, Modal, PageHeader, Spinner, Textarea, useToast } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Profile, Quote } from '@/lib/types'

export default function Quotes() {
  const { user } = useAuth()
  const { push } = useToast()
  const [items, setItems] = useState<Quote[] | null>(null)
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ text: '', author: '', book_title: '' })
  const [busy, setBusy] = useState(false)

  async function load() { const [q, p] = await Promise.all([api.listQuotes(), api.listProfiles()]); setItems(q); setProfiles(p) }
  useEffect(() => { load() }, [])

  async function add() {
    setBusy(true)
    try { await api.addQuote(form); push('تم حفظ الاقتباس.'); setOpen(false); setForm({ text: '', author: '', book_title: '' }); load() }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }
  if (!items) return <Spinner label="جارٍ تحميل الاقتباسات" />

  return (
    <div>
      <PageHeader eyebrow="هوامش" title="اقتباسات محفوظة" description="عبارات تستحق الاحتفاظ بها، مع القارئ الذي حفظها."
        action={<Button onClick={() => user ? setOpen(true) : push('سجّل الدخول لحفظ اقتباس.', 'error')}><Plus className="h-4 w-4" /> أضف اقتباسًا</Button>} />
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map(q => (
          <Card key={q.id} className="flex flex-col p-5">
            <Qi className="h-4 w-4 text-primary" />
            <blockquote className="mt-2 flex-1 font-serif text-[15px] leading-relaxed">“{q.text}”</blockquote>
            <div className="mt-3 flex items-end justify-between gap-2">
              <div>
                <p className="text-xs font-medium">— {q.author}</p>
                {q.book_title && <p className="text-[11px] text-muted-foreground">{q.book_title}</p>}
                <Link to={`/reader/${q.added_by}`} className="text-[11px] text-primary hover:underline">حفظه {profiles.find(p => p.id === q.added_by)?.display_name}</Link>
              </div>
              {user && (user.id === q.added_by || user.role === 'admin') && (
                <Button size="icon" variant="ghost" aria-label="احذف الاقتباس" onClick={async () => { await api.deleteQuote(q.id); push('تم الحذف.'); load() }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
              )}
            </div>
          </Card>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="احفظ اقتباسًا" footer={<><Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button><Button onClick={add} loading={busy}>حفظ</Button></>}>
        <Field label="الاقتباس" htmlFor="qt"><Textarea id="qt" value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} /></Field>
        <Field label="المؤلف" htmlFor="qa"><Input id="qa" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} /></Field>
        <Field label="الكتاب" htmlFor="qb"><Input id="qb" value={form.book_title} onChange={e => setForm({ ...form, book_title: e.target.value })} /></Field>
      </Modal>
    </div>
  )
}
