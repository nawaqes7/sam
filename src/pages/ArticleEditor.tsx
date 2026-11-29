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
    if (!form.title.trim() || !form.content.trim()) return push('A title and body are required.', 'error')
    setBusy(true)
    try {
      const a: any = await api.saveArticle({
        id: id || undefined, title: form.title, excerpt: form.excerpt, content: form.content,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), status,
      })
      push(status === 'published' ? 'Published.' : 'Draft saved.')
      nav(status === 'published' ? `/articles/${a.slug}` : '/articles/my')
    } catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }

  if (loading) return <Spinner label="Loading draft" />
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Editor" title={id ? 'Edit article' : 'New article'} description="Headings use “## ”. Blank lines separate paragraphs." />
      <Card className="p-5">
        <Field label="Title" htmlFor="title"><Input id="title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="What is this piece about?" /></Field>
        <Field label="Standfirst / excerpt" htmlFor="excerpt" hint="One or two sentences shown in listings."><Textarea id="excerpt" value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })} /></Field>
        <Field label="Body" htmlFor="body"><Textarea id="body" className="min-h-[320px] font-serif text-[15px] leading-relaxed" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} /></Field>
        <Field label="Tags" htmlFor="tags" hint="Comma separated."><Input id="tags" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="reading, attention, essay" /></Field>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => save('draft')} loading={busy}>Save draft</Button>
          <Button onClick={() => save('published')} loading={busy}>Publish</Button>
        </div>
      </Card>
    </div>
  )
}
