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
    try { await api.submitResearch(form); push('أُرسل البحث للمراجعة.'); nav('/research-papers') }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow="ساهم" title="إرسال بحث علمي" description="تُحال المشاركات إلى المراجعة، ولا تظهر للعامة إلا المشاركات المعتمدة." />
      <Card className="p-6">
        <form onSubmit={submit}>
          <Field label="العنوان" htmlFor="t"><Input id="t" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="المؤلفون" htmlFor="a"><Input id="a" required value={form.authors} onChange={e => setForm({ ...form, authors: e.target.value })} placeholder="ك. راو، م. بهانداري" /></Field>
          <Field label="المجال" htmlFor="tp"><Select id="tp" value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })}>{[['Cognitive Science','العلوم المعرفية'],['Social Science','العلوم الاجتماعية'],['Linguistics','اللسانيات'],['Education','التربية'],['Neuroscience','علم الأعصاب'],['Library Science','علوم المكتبات']].map(([value,label]) => <option key={value} value={value}>{label}</option>)}</Select></Field>
          <Field label="الملخص" htmlFor="ab"><Textarea id="ab" required value={form.abstract} onChange={e => setForm({ ...form, abstract: e.target.value })} /></Field>
          <Field label="رابط البحث" htmlFor="u" hint="رابط DOI أو ملف PDF (اختياري)."><Input id="u" dir="ltr" type="url" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} /></Field>
          <Button type="submit" loading={busy}>إرسال للمراجعة</Button>
        </form>
      </Card>
    </div>
  )
}
