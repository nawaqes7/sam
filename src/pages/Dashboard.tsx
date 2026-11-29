import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Bell, PenLine, Users, ArrowRight } from 'lucide-react'
import { Badge, Button, Card, Progress, SectionTitle, Spinner } from '@/components/ui'
import { BookCover } from '@/components/book'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Article, Book, Notification, ShelfItem } from '@/lib/types'
import { timeAgo } from '@/lib/slug'

export default function Dashboard() {
  const { user } = useAuth()
  const [shelf, setShelf] = useState<ShelfItem[] | null>(null)
  const [books, setBooks] = useState<Book[]>([])
  const [articles, setArticles] = useState<Article[]>([])
  const [notes, setNotes] = useState<Notification[]>([])
  const [followers, setFollowers] = useState(0)
  const [following, setFollowing] = useState(0)

  useEffect(() => {
    if (!user) return
    api.listShelf(user.id).then(setShelf)
    api.listBooks().then(setBooks)
    api.listArticles({ authorId: user.id, includeDrafts: true }).then(setArticles)
    api.listNotifications().then(setNotes)
    api.followers(user.id).then(f => setFollowers(f.length))
    api.following(user.id).then(f => setFollowing(f.length))
  }, [user?.id])

  if (!user || !shelf) return <Spinner label="Loading dashboard" />
  const reading = shelf.filter(s => s.status === 'reading')
  const finished = shelf.filter(s => s.status === 'finished')
  const bookOf = (id: string) => books.find(b => b.id === id)

  return (
    <div className="space-y-8">
      <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-primary/15 font-serif text-xl font-semibold text-primary">
          {user.display_name.split(' ').map(w => w[0]).join('')}
        </span>
        <div className="flex-1">
          <h1 className="text-2xl">{user.display_name}</h1>
          <p className="text-sm text-muted-foreground">@{user.username}{user.city ? ` · ${user.city}, ${user.country}` : ''}</p>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">{user.bio || 'No bio yet — add one in settings.'}</p>
        </div>
        <div className="flex gap-4 text-center">
          {[['Finished', finished.length], ['Reading', reading.length], ['Followers', followers], ['Following', following]].map(([l, n]) => (
            <div key={String(l)}><p className="font-serif text-xl">{n as number}</p><p className="text-[11px] uppercase tracking-wider text-muted-foreground">{l}</p></div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <SectionTitle action={<Link to="/bookshelf" className="text-sm text-primary hover:underline">Full shelf</Link>}>Currently reading</SectionTitle>
          {reading.length === 0 ? (
            <Card className="p-6 text-sm text-muted-foreground">Nothing in progress. <Link to="/library" className="text-primary hover:underline">Pick something up</Link>.</Card>
          ) : (
            <div className="space-y-3">
              {reading.map(s => {
                const b = bookOf(s.book_id); if (!b) return null
                return (
                  <Card key={s.id} className="flex items-center gap-3 p-3">
                    <BookCover book={b} width={44} />
                    <div className="min-w-0 flex-1">
                      <Link to={`/book/${b.id}`} className="truncate font-serif text-sm hover:text-primary">{b.title}</Link>
                      <p className="text-[11px] text-muted-foreground">{b.author}</p>
                      <div className="mt-1.5 flex items-center gap-2"><Progress value={s.progress} className="h-1.5" /><span className="text-[11px] text-muted-foreground">{s.progress}%</span></div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}

          <SectionTitle action={<Link to="/articles/my" className="text-sm text-primary hover:underline">Manage</Link>}><span className="mt-8 block">Your writing</span></SectionTitle>
          {articles.length === 0 ? (
            <Card className="p-6 text-sm text-muted-foreground">You have not written anything yet. <Link to="/articles/write" className="text-primary hover:underline">Start a draft</Link>.</Card>
          ) : (
            <div className="space-y-2">
              {articles.slice(0, 4).map(a => (
                <Card key={a.id} className="flex items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
                    <Link to={`/articles/${a.slug}`} className="block truncate text-sm font-medium hover:text-primary">{a.title}</Link>
                    <p className="text-[11px] text-muted-foreground">{a.views} views · {timeAgo(a.created_at)}</p>
                  </div>
                  <Badge variant={a.status === 'published' ? 'success' : 'outline'}>{a.status}</Badge>
                </Card>
              ))}
            </div>
          )}
        </div>

        <aside>
          <SectionTitle action={<Link to="/notifications" className="text-sm text-primary hover:underline">All</Link>}>Recent activity</SectionTitle>
          <Card className="divide-y divide-border">
            {notes.length === 0 && <p className="p-4 text-sm text-muted-foreground">No notifications yet.</p>}
            {notes.slice(0, 6).map(n => (
              <div key={n.id} className="flex items-start gap-2 p-3">
                <Bell className="mt-0.5 h-3.5 w-3.5 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-sm">{n.title}</p>
                  {n.body && <p className="truncate text-[11px] text-muted-foreground">{n.body}</p>}
                  <p className="text-[10px] text-muted-foreground">{timeAgo(n.created_at)}</p>
                </div>
              </div>
            ))}
          </Card>
          <div className="mt-4 grid gap-2">
            <Link to="/articles/write"><Button variant="outline" className="w-full justify-start"><PenLine className="h-4 w-4" /> Write something</Button></Link>
            <Link to="/groups"><Button variant="outline" className="w-full justify-start"><Users className="h-4 w-4" /> Find a group</Button></Link>
            <Link to="/reading-stats"><Button variant="outline" className="w-full justify-start"><BookOpen className="h-4 w-4" /> Reading stats</Button></Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
