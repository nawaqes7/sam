import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { MapPin, MessageSquare, UserPlus, UserCheck, Globe } from 'lucide-react'
import { Avatar, Badge, Button, Card, PageHeader, Progress, Spinner, Tabs, useToast } from '@/components/ui'
import { BookCover } from '@/components/book'
import { PostCard } from '@/components/social/PostCard'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Book, Post, Profile, ShelfItem } from '@/lib/types'
import { formatDate, formatNumber } from '@/lib/slug'

export default function ReaderProfile() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const { push } = useToast()
  const nav = useNavigate()
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined)
  const [shelf, setShelf] = useState<ShelfItem[]>([])
  const [books, setBooks] = useState<Book[]>([])
  const [posts, setPosts] = useState<Post[]>([])
  const [following, setFollowing] = useState(false)
  const [followers, setFollowers] = useState(0)
  const [followingCount, setFollowingCount] = useState(0)
  const [tab, setTab] = useState<'shelf' | 'posts'>('shelf')

  useEffect(() => {
    api.getProfile(id).then(async p => {
      setProfile(p)
      if (!p) return
      const [s, b, ps, fw, fg] = await Promise.all([
        api.listShelf(p.id), api.listBooks(), api.listPosts({ userId: p.id }), api.followers(p.id), api.following(p.id),
      ])
      setShelf(s); setBooks(b); setPosts(ps); setFollowers(fw.length); setFollowingCount(fg.length)
      if (user) setFollowing(await api.isFollowing(user.id, p.id))
    })
  }, [id, user?.id])

  if (profile === undefined) return <Spinner label="جارٍ تحميل القارئ" />
  if (profile === null) return <Card className="p-8 text-center"><h1 className="text-xl">لم يُعثر على القارئ</h1><Link to="/social" className="mt-2 inline-block text-sm text-primary hover:underline">العودة إلى المنشورات</Link></Card>

  const isMe = user?.id === profile.id
  async function follow() {
    if (!user) return push('سجّل الدخول لمتابعة القرّاء.', 'error')
    try { const now = await api.toggleFollow(profile!.id); setFollowing(now); setFollowers(n => n + (now ? 1 : -1)) }
    catch (e: any) { push(e.message, 'error') }
  }
  async function message() {
    if (!user) return push('سجّل الدخول لإرسال رسالة.', 'error')
    try { const c: any = await api.getOrCreateConversation(profile!.id); nav(`/messages?c=${c.id}`) }
    catch (e: any) { push(e.message, 'error') }
  }

  return (
    <div>
      <Card className="mb-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
        <Avatar name={profile.display_name} src={profile.avatar_url} size={72} />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl">{profile.display_name}</h1>
            {profile.role !== 'user' && <Badge variant="accent">{{ admin: 'مدير', moderator: 'مشرف' }[profile.role] || profile.role}</Badge>}
          </div>
          <p dir="ltr" className="text-sm text-muted-foreground">@{profile.username}</p>
          <p className="mt-2 max-w-xl text-sm">{profile.bio || 'لم يكتب هذا القارئ نبذةً عنه بعد.'}</p>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            {profile.city && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {profile.city}, {profile.country}</span>}
            {profile.website && <a dir="ltr" href={profile.website} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 hover:text-primary"><Globe className="h-3 w-3" /> {profile.website.replace(/^https?:\/\//, '')}</a>}
            <span>انضمّ في {formatDate(profile.created_at)}</span>
          </div>
          <div className="mt-3 flex gap-5 text-sm">
            <span><b className="font-serif text-base">{formatNumber(followers)}</b> <span className="text-muted-foreground">متابعًا</span></span>
            <span><b className="font-serif text-base">{formatNumber(followingCount)}</b> <span className="text-muted-foreground">يتابع</span></span>
            <span><b className="font-serif text-base">{formatNumber(shelf.filter(s => s.status === 'finished').length)}</b> <span className="text-muted-foreground">كتابًا أتمّ قراءته</span></span>
          </div>
        </div>
        {!isMe && (
          <div className="flex gap-2">
            <Button variant={following ? 'outline' : 'primary'} onClick={follow}>
              {following ? <><UserCheck className="h-4 w-4" /> تتابعه</> : <><UserPlus className="h-4 w-4" /> متابعة</>}
            </Button>
            <Button variant="outline" onClick={message}><MessageSquare className="h-4 w-4" /> مراسلة</Button>
          </div>
        )}
        {isMe && <Link to="/settings"><Button variant="outline">عدّل الملف الشخصي</Button></Link>}
      </Card>

      <Tabs active={tab} onChange={id => setTab(id as any)} tabs={[{ id: 'shelf', label: 'رفّ الكتب', count: shelf.length }, { id: 'posts', label: 'المنشورات', count: posts.length }]} />

      {tab === 'shelf' ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {shelf.length === 0 && <p className="text-sm text-muted-foreground">لا توجد كتب على هذا الرف بعد.</p>}
          {shelf.map(s => {
            const b = books.find(x => x.id === s.book_id); if (!b) return null
            return (
              <Card key={s.id} className="flex gap-3 p-3">
                <Link to={`/book/${b.id}`}><BookCover book={b} width={48} /></Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/book/${b.id}`} className="block truncate font-serif text-sm hover:text-primary">{b.title}</Link>
                  <p className="text-[11px] text-muted-foreground">{b.author}</p>
                  <div className="mt-1 flex items-center gap-1.5"><Progress value={s.progress} className="h-1" /><span className="text-[10px] text-muted-foreground">{formatNumber(s.progress)}%</span></div>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {posts.length === 0 && <Card className="p-6 text-sm text-muted-foreground">لا توجد منشورات بعد.</Card>}
          {posts.map(p => <PostCard key={p.id} post={p} author={profile} book={books.find(b => b.id === p.book_id)} />)}
        </div>
      )}
    </div>
  )
}
