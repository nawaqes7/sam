import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Field, Button, Card, Input, PageHeader, Spinner, Textarea, useToast } from '@/components/ui'
import { api } from '@/lib/api'
import type { Article } from '@/lib/types'

export default function ArticleEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const { push } = useToast()
  const [loading, setLoading] = useState(Boolean(id))
  const [form, setForm] = useState({ title: '', excerpt: '', content: '', tags: '' })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!id) return
    api.getArticle(id).then((a: Article | null) => {
      if (a) setForm({ title: a.title, excerpt: a.excerpt, content: a.content, tags: a.tags.join(', ') })
      setLoading(false)
    })
  }, [id])

  async function save(status: 'draft' | 'published') {
    if (!form.title.trim() || !form.content.trim()) return push('العنوان والمتن مطلوبان.', 'error')
    setBusy(true)
    try {
      const a: any = await api.saveArticle({
        id: id || undefined, title: form.title, excerpt: form.excerpt, content: form.content,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), status,
      })
      push(status === 'published' ? 'نُشر المقال.' : 'حُفظت المسودة.')
      nav(status === 'published' ? `/articles/${a.slug}` : '/articles/my')
    } catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }

  if (loading) return <Spinner label="جارٍ تحميل المسودة" />
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="المحرّر" title={id ? 'تعديل المقال' : 'مقال جديد'} description="اكتب “## ” في بداية السطر لإنشاء عنوان فرعي، وافصل الفقرات بأسطر فارغة." />
      <Card className="p-5">
        <Field label="العنوان" htmlFor="title"><Input id="title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="عمّ يتناول هذا المقال؟" /></Field>
        <Field label="المقدمة / المقتطف" htmlFor="excerpt" hint="جملة أو جملتان تظهران في قوائم المقالات."><Textarea id="excerpt" value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })} /></Field>
        <Field label="المتن" htmlFor="body"><Textarea id="body" className="min-h-[320px] font-serif text-[15px] leading-relaxed" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} /></Field>
        <Field label="الوسوم" htmlFor="tags" hint="افصل بينها بفواصل."><Input id="tags" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="قراءة، انتباه، مقال" /></Field>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => save('draft')} loading={busy}>حفظ المسودة</Button>
          <Button onClick={() => save('published')} loading={busy}>نشر</Button>
        </div>
      </Card>
    </div>
  )
}
