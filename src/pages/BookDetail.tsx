import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, BookOpen, MessageSquare } from 'lucide-react'
import { Badge, Button, Card, PageHeader, Progress, Spinner, Stars, Textarea, useToast } from '@/components/ui'
import { BookCover, ShelfButton } from '@/components/book'
import { PostCard } from '@/components/social/PostCard'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Book, Post, Profile, ShelfItem } from '@/lib/types'
import { formatNumber } from '@/lib/slug'

export default function BookDetail() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const { push } = useToast()
  const [book, setBook] = useState<Book | null | undefined>(undefined)
  const [entry, setEntry] = useState<ShelfItem | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    const b = await api.getBook(id); setBook(b)
    if (b) {
      const [ps, pr] = await Promise.all([api.listPosts({ bookId: b.id }), api.listProfiles()])
      setPosts(ps); setProfiles(pr)
    }
    if (user) setEntry(await api.shelfEntry(user.id, id))
  }
  useEffect(() => { load() /* eslint-disable-next-line */ }, [id, user?.id])

  if (book === undefined) return <Spinner label="جارٍ تحميل الكتاب" />
  if (book === null) return <Card className="p-8 text-center"><h1 className="text-xl">لم يُعثر على الكتاب</h1><Link to="/library" className="mt-2 inline-block text-sm text-primary hover:underline">العودة إلى المكتبة</Link></Card>

  async function shareThought() {
    if (!note.trim()) return
    setBusy(true)
    try { await api.createPost({ content: note, book_id: book!.id }); setNote(''); push('نُشر في موجز المنشورات.'); load() }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }
  async function rate(n: number) {
    if (!user) return push('سجّل الدخول لتقييم الكتاب.', 'error')
    try { await api.rateRead(user.id, book!.id, n); push('حُفظ التقييم.'); load() } catch (e: any) { push(e.message, 'error') }
  }

  return (
    <div>
      <Link to="/library" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowRight className="h-4 w-4" /> المكتبة</Link>
      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <div>
          <BookCover book={book} width={220} className="mx-auto" />
          <div className="mt-4 flex flex-col gap-2">
            <ShelfButton book={book} initial={entry} onChange={() => load()} />
            {entry?.status === 'finished' && (
              <div className="rounded-md border border-border p-3">
                <p className="mb-1 text-xs text-muted-foreground">تقييمك</p>
                <Stars value={entry.rating || 0} onChange={rate} size={20} />
              </div>
            )}
            {entry && entry.status === 'reading' && (
              <div className="rounded-md border border-border p-3">
                <div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>التقدّم</span><span>{formatNumber(entry.progress)}%</span></div>
                <Progress value={entry.progress} />
                <div className="mt-2 flex gap-1">
                  {[10, 25, 50, 100].map(p => (
                    <Button key={p} size="sm" variant="outline" onClick={async () => { await api.setProgress(user!.id, book.id, entry.progress + p); load() }}>+{formatNumber(p)}%</Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <PageHeader eyebrow={book.genre} title={book.title} description={`لـ ${book.author}`} />
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1.5"><Stars value={book.rating} /><span className="text-muted-foreground">{formatNumber(Number(book.rating.toFixed(1)))} · {formatNumber(book.ratings_count)} تقييمًا</span></span>
            {book.year && <Badge variant="outline">{formatNumber(book.year)}</Badge>}
            {book.pages && <Badge variant="outline">{formatNumber(book.pages)} صفحة</Badge>}
            <Badge variant="outline">{book.language}</Badge>
          </div>
          <p className="prose-reader max-w-2xl">{book.description}</p>

          <Card className="mt-8 p-4">
            <h2 className="mb-2 font-serif text-lg">شارك رأيك في هذا الكتاب</h2>
            <Textarea value={note} onChange={e => setNote(e.target.value)} placeholder={user ? 'جملة أعجبتك، أو تساؤل، أو عبارة وضعت تحتها خطًا…' : 'سجّل الدخول للنشر'} />
            <div className="mt-2 flex justify-end"><Button onClick={shareThought} loading={busy} disabled={!note.trim()}>نشر</Button></div>
          </Card>

          <section className="mt-8">
            <h2 className="mb-3 flex items-center gap-2 font-serif text-lg"><MessageSquare className="h-4 w-4" /> ملاحظات القرّاء ({formatNumber(posts.length)})</h2>
            <div className="space-y-3">
              {posts.length === 0 && <p className="text-sm text-muted-foreground">لا توجد ملاحظات على هذا الكتاب بعد.</p>}
              {posts.map(p => <PostCard key={p.id} post={p} author={profiles.find(x => x.id === p.user_id)} book={book} />)}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
