import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Bell, PenLine, Users, ArrowRight } from 'lucide-react'
import { Badge, Button, Card, Progress, SectionTitle, Spinner } from '@/components/ui'
import { BookCover } from '@/components/book'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Article, Book, Notification, ShelfItem } from '@/lib/types'
import { formatNumber, timeAgo } from '@/lib/slug'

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

  if (!user || !shelf) return <Spinner label="جارٍ تحميل لوحة المعلومات" />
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
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">{user.bio || 'لا توجد نبذة بعد — أضفها من الإعدادات.'}</p>
        </div>
        <div className="flex gap-4 text-center">
          {[['أنهيتها', finished.length], ['أقرأها الآن', reading.length], ['المتابعون', followers], ['أتابعهم', following]].map(([l, n]) => (
            <div key={String(l)}><p className="font-serif text-xl">{n as number}</p><p className="text-[11px] uppercase tracking-wider text-muted-foreground">{l}</p></div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <SectionTitle action={<Link to="/bookshelf" className="text-sm text-primary hover:underline">رفّي كاملًا</Link>}>أقرأها حاليًا</SectionTitle>
          {reading.length === 0 ? (
            <Card className="p-6 text-sm text-muted-foreground">لا شيء قيد القراءة حاليًا. <Link to="/library" className="text-primary hover:underline">اختر كتابًا لتبدأ</Link>.</Card>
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
                      <div className="mt-1.5 flex items-center gap-2"><Progress value={s.progress} className="h-1.5" /><span className="text-[11px] text-muted-foreground">{formatNumber(s.progress)}%</span></div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}

          <SectionTitle action={<Link to="/articles/my" className="text-sm text-primary hover:underline">إدارة</Link>}><span className="mt-8 block">كتاباتي</span></SectionTitle>
          {articles.length === 0 ? (
            <Card className="p-6 text-sm text-muted-foreground">لم تكتب أي شيء بعد. <Link to="/articles/write" className="text-primary hover:underline">ابدأ مسودة</Link>.</Card>
          ) : (
            <div className="space-y-2">
              {articles.slice(0, 4).map(a => (
                <Card key={a.id} className="flex items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
                    <Link to={`/articles/${a.slug}`} className="block truncate text-sm font-medium hover:text-primary">{a.title}</Link>
                    <p className="text-[11px] text-muted-foreground">{formatNumber(a.views)} مشاهدة · {timeAgo(a.created_at)}</p>
                  </div>
                  <Badge variant={a.status === 'published' ? 'success' : 'outline'}>{a.status === 'published' ? 'منشور' : a.status === 'draft' ? 'مسودة' : a.status}</Badge>
                </Card>
              ))}
            </div>
          )}
        </div>

        <aside>
          <SectionTitle action={<Link to="/notifications" className="text-sm text-primary hover:underline">عرض الكل</Link>}>النشاط الأخير</SectionTitle>
          <Card className="divide-y divide-border">
            {notes.length === 0 && <p className="p-4 text-sm text-muted-foreground">لا توجد إشعارات بعد.</p>}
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
            <Link to="/articles/write"><Button variant="outline" className="w-full justify-start"><PenLine className="h-4 w-4" /> اكتب شيئًا</Button></Link>
            <Link to="/groups"><Button variant="outline" className="w-full justify-start"><Users className="h-4 w-4" /> ابحث عن مجموعة</Button></Link>
            <Link to="/reading-stats"><Button variant="outline" className="w-full justify-start"><BookOpen className="h-4 w-4" /> إحصاءات القراءة</Button></Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
