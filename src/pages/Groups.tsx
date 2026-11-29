import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Plus, Users } from 'lucide-react'
import { Badge, Button, Card, Field, Input, Modal, PageHeader, Select, Spinner, Textarea, useToast } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Book, Group, Profile } from '@/lib/types'

export default function Groups() {
  const { user } = useAuth()
  const { push } = useToast()
  const nav = useNavigate()
  const [groups, setGroups] = useState<Group[] | null>(null)
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [books, setBooks] = useState<Book[]>([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', book_id: '', privacy: 'public' })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.listGroups().then(setGroups)
    api.listProfiles().then(setProfiles)
    api.listBooks().then(setBooks)
  }, [])

  async function create() {
    setBusy(true)
    try {
      const g = await api.createGroup({ ...form, book_id: form.book_id || null, privacy: form.privacy as any })
      push('Group created.'); setOpen(false); nav(`/groups/${g.id}`)
    } catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }

  if (!groups) return <Spinner label="Loading groups" />
  return (
    <div>
      <PageHeader eyebrow="Together" title="Reading groups" description="Small circles with one book, one thread, and no obligation to finish on schedule."
        action={user ? <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New group</Button> : <Link to="/signin"><Button>Sign in to create</Button></Link>} />
      <div className="grid gap-4 sm:grid-cols-2">
        {groups.map(g => {
          const owner = profiles.find(p => p.id === g.owner_id)
          const book = books.find(b => b.id === g.book_id)
          return (
            <Card key={g.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <Link to={`/groups/${g.id}`}><h2 className="font-serif text-lg hover:text-primary">{g.name}</h2></Link>
                {g.privacy === 'private' && <Badge variant="outline"><Lock className="mr-1 h-3 w-3" /> Private</Badge>}
              </div>
              <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{g.description}</p>
              {book && <p className="mt-2 text-xs text-muted-foreground">Reading: <Link to={`/book/${book.id}`} className="text-primary hover:underline">{book.title}</Link></p>}
              <p className="mt-3 text-[11px] text-muted-foreground">Led by {owner?.display_name || 'a reader'}</p>
              <Link to={`/groups/${g.id}`}><Button variant="outline" size="sm" className="mt-3"><Users className="h-3.5 w-3.5" /> Open group</Button></Link>
            </Card>
          )
        })}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Create a reading group"
        footer={<><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={create} loading={busy}>Create</Button></>}>
        <Field label="Group name" htmlFor="gname"><Input id="gname" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sunday Poetry" /></Field>
        <Field label="Description" htmlFor="gdesc"><Textarea id="gdesc" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What will this group read and how often?" /></Field>
        <Field label="Book" htmlFor="gbook"><Select id="gbook" value={form.book_id} onChange={e => setForm({ ...form, book_id: e.target.value })}><option value="">No specific book</option>{books.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}</Select></Field>
        <Field label="Privacy" htmlFor="gpriv"><Select id="gpriv" value={form.privacy} onChange={e => setForm({ ...form, privacy: e.target.value })}><option value="public">Public — anyone can join</option><option value="private">Private — members only</option></Select></Field>
      </Modal>
    </div>
  )
}
