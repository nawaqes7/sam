import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Field, Input, PageHeader, Select, Textarea, useToast } from '@/components/ui'
import { api } from '@/lib/api'

export default function ResearchSubmit() {
  const [form, setForm] = useState({ title: '', authors: '', abstract: '', topic: 'Cognitive Science', url: '' })
  const [busy, setBusy] = useState(false)
  const nav = useNavigate()
  const { push } = useToast()
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true)
    try { await api.submitResearch(form); push('Submitted for moderation.'); nav('/research-papers') }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow="Contribute" title="Submit a research paper" description="Submissions are queued for moderation. Only approved entries appear publicly." />
      <Card className="p-6">
        <form onSubmit={submit}>
          <Field label="Title" htmlFor="t"><Input id="t" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Authors" htmlFor="a"><Input id="a" required value={form.authors} onChange={e => setForm({ ...form, authors: e.target.value })} placeholder="K. Rao, M. Bhandari" /></Field>
          <Field label="Topic" htmlFor="tp"><Select id="tp" value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })}>{['Cognitive Science','Social Science','Linguistics','Education','Neuroscience','Library Science'].map(t => <option key={t}>{t}</option>)}</Select></Field>
          <Field label="Abstract" htmlFor="ab"><Textarea id="ab" required value={form.abstract} onChange={e => setForm({ ...form, abstract: e.target.value })} /></Field>
          <Field label="Link to the paper" htmlFor="u" hint="Optional DOI or PDF URL."><Input id="u" type="url" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} /></Field>
          <Button type="submit" loading={busy}>Submit for review</Button>
        </form>
      </Card>
    </div>
  )
}
