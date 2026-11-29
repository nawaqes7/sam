import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MessageSquare, Send } from 'lucide-react'
import { Button, Card, EmptyState, Input, PageHeader, Spinner, useToast } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Conversation, Message, Profile } from '@/lib/types'
import { timeAgo } from '@/lib/slug'
import { cn } from '@/lib/cn'

export default function Messages() {
  const { user } = useAuth()
  const { push } = useToast()
  const [params] = useSearchParams()
  const [convs, setConvs] = useState<Conversation[] | null>(null)
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [active, setActive] = useState<string | null>(params.get('c'))
  const [msgs, setMsgs] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)

  async function loadConvs() {
    const c = await api.listConversations(); setConvs(c)
    if (!active && c[0]) setActive(c[0].id)
  }
  useEffect(() => { loadConvs(); api.listProfiles().then(setProfiles) /* eslint-disable-next-line */ }, [])
  useEffect(() => { if (active) api.listMessages(active).then(setMsgs) }, [active])

  async function send() {
    if (!active || !draft.trim()) return
    setBusy(true)
    try { await api.sendMessage(active, draft); setDraft(''); setMsgs(await api.listMessages(active)); loadConvs() }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }
  async function startWith(id: string) {
    try { const c: any = await api.getOrCreateConversation(id); setActive(c.id); loadConvs() } catch (e: any) { push(e.message, 'error') }
  }

  if (!convs) return <Spinner label="Loading messages" />
  const other = (c: Conversation) => profiles.find(p => p.id === c.participants.find(x => x !== user?.id))

  return (
    <div>
      <PageHeader eyebrow="Private" title="Messages" description="Direct conversations with other readers. Nothing here is public." />
      <div className="grid gap-4 md:grid-cols-[260px_1fr]">
        <div className="space-y-1.5">
          {convs.length === 0 && <Card className="p-4 text-xs text-muted-foreground">No conversations yet. Open a reader's profile and choose Message.</Card>}
          {convs.map(c => {
            const o = other(c)
            return (
              <button key={c.id} onClick={() => setActive(c.id)} className={cn('w-full rounded-md border p-3 text-left', active === c.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-secondary/60')}>
                <p className="truncate text-sm font-medium">{o?.display_name || 'Reader'}</p>
                <p className="truncate text-[11px] text-muted-foreground">{c.last_message || 'No messages yet'}</p>
                <p className="text-[10px] text-muted-foreground">{timeAgo(c.last_message_at)}</p>
              </button>
            )
          })}
          <Card className="p-3">
            <p className="mb-2 text-[11px] font-medium text-muted-foreground">Start a conversation</p>
            <div className="space-y-1">
              {profiles.filter(p => p.id !== user?.id).slice(0, 5).map(p => (
                <button key={p.id} onClick={() => startWith(p.id)} className="block w-full truncate rounded px-1 py-1 text-left text-xs hover:bg-secondary">{p.display_name}</button>
              ))}
            </div>
          </Card>
        </div>
        <Card className="flex min-h-[420px] flex-col">
          {!active ? (
            <div className="flex flex-1 items-center justify-center"><EmptyState icon={<MessageSquare className="h-6 w-6" />} title="Select a conversation" description="Choose a reader on the left to begin." /></div>
          ) : (
            <>
              <div className="flex-1 space-y-2 overflow-y-auto p-4">
                {msgs.length === 0 && <p className="text-sm text-muted-foreground">No messages yet — say hello.</p>}
                {msgs.map(m => (
                  <div key={m.id} className={cn('max-w-[80%] rounded-lg px-3 py-2 text-sm', m.sender_id === user?.id ? 'ml-auto bg-primary text-primary-foreground' : 'bg-secondary')}>
                    {m.content}
                    <span className={cn('mt-1 block text-[10px]', m.sender_id === user?.id ? 'text-primary-foreground/70' : 'text-muted-foreground')}>{timeAgo(m.created_at)}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 border-t border-border p-3">
                <Input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Write a message" onKeyDown={e => e.key === 'Enter' && send()} />
                <Button size="icon" onClick={send} loading={busy} aria-label="Send"><Send className="h-4 w-4" /></Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
