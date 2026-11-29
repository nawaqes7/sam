import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Bookmark, Check, Trash2 } from 'lucide-react'
import { Badge, Button, Card, EmptyState, PageHeader, Progress, Spinner, Stars, Tabs, useToast } from '@/components/ui'
import { BookCover } from '@/components/book'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Book, ShelfItem, ShelfStatus } from '@/lib/types'

const labels: Record<ShelfStatus, string> = { reading: 'Reading', want_to_read: 'Want to read', finished: 'Finished', dnf: 'Set aside' }

export default function Bookshelf() {
  const { user } = useAuth()
  const { push } = useToast()
  const [items, setItems] = useState<ShelfItem[] | null>(null)
  const [books, setBooks] = useState<Book[]>([])
  const [tab, setTab] = useState<'reading' | 'want_to_read' | 'finished' | 'dnf'>('reading')

  async function load() {
    if (!user) return
    const [s, b] = await Promise.all([api.listShelf(user.id), api.listBooks()])
    setItems(s); setBooks(b)
  }
  useEffect(() => { load() /* eslint-disable-next-line */ }, [user?.id])

  if (!items) return <Spinner label="Loading your shelf" />
  const bookOf = (id: string) => books.find(b => b.id === id)
  const counts = Object.fromEntries((Object.keys(labels) as ShelfStatus[]).map(k => [k, items.filter(i => i.status === k).length]))
  const list = items.filter(i => i.status === tab)

  return (
    <div>
      <PageHeader eyebrow="Your reading" title="Bookshelf" description="Everything you are reading, plan to read, or have finished." action={<Link to="/library"><Button variant="outline">Find more books</Button></Link>} />
      <Tabs active={tab} onChange={id => setTab(id as any)} tabs={(Object.keys(labels) as ShelfStatus[]).map(k => ({ id: k, label: labels[k], count: counts[k] }))} />

      {list.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={<BookOpen className="h-6 w-6" />} title={`Nothing in “${labels[tab]}”`} description="Add a book from the library and it will appear here."
            action={<Link to="/library"><Button>Browse the library</Button></Link>} />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {list.map(item => {
            const b = bookOf(item.book_id); if (!b) return null
            return (
              <Card key={item.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <Link to={`/book/${b.id}`}><BookCover book={b} width={64} /></Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/book/${b.id}`} className="font-serif text-base hover:text-primary">{b.title}</Link>
                  <p className="text-xs text-muted-foreground">{b.author} · {b.genre}</p>
                  {item.status === 'reading' && (
                    <div className="mt-2 max-w-xs">
                      <div className="mb-1 flex justify-between text-[11px] text-muted-foreground"><span>Progress</span><span>{item.progress}%</span></div>
                      <Progress value={item.progress} />
                      <div className="mt-1.5 flex gap-1">
                        {[5, 10, 25].map(p => (
                          <Button key={p} size="sm" variant="outline" onClick={async () => { await api.setProgress(user!.id, b.id, item.progress + p); load() }}>+{p}%</Button>
                        ))}
                      </div>
                    </div>
                  )}
                  {item.status === 'finished' && item.rating ? <div className="mt-1"><Stars value={item.rating} size={13} /></div> : null}
                </div>
                <div className="flex items-center gap-2">
                  <select className="h-9 rounded-md border border-input bg-card px-2 text-xs" value={item.status}
                    onChange={async e => { await api.setShelf(user.id, b.id, e.target.value as ShelfStatus, item.progress); push('Shelf updated.'); load() }}>
                    {(Object.keys(labels) as ShelfStatus[]).map(k => <option key={k} value={k}>{labels[k]}</option>)}
                  </select>
                  <Button size="icon" variant="ghost" aria-label="Remove from shelf"
                    onClick={async () => { await api.removeFromShelf(user.id, b.id); push('Removed.'); load() }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
