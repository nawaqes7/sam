import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Lock, Users } from 'lucide-react'
import { Avatar, Badge, Button, Card, PageHeader, Spinner, Tabs, useToast } from '@/components/ui'
import { Composer, PostCard } from '@/components/social/PostCard'
import { BookCover } from '@/components/book'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Book, Group, Post, Profile } from '@/lib/types'
import { formatNumber } from '@/lib/slug'

export default function GroupDetail() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const { push } = useToast()
  const [group, setGroup] = useState<Group | null | undefined>(undefined)
  const [members, setMembers] = useState<Profile[]>([])
  const [posts, setPosts] = useState<Post[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [book, setBook] = useState<Book | null>(null)
  const [member, setMember] = useState(false)
  const [tab, setTab] = useState<'discussion' | 'members'>('discussion')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    api.getGroup(id).then(g => { setGroup(g); if (g?.book_id) api.getBook(g.book_id).then(setBook) })
    api.listGroupMembers(id).then(setMembers)
    api.listProfiles().then(setProfiles)
    api.listPosts({ groupId: id }).then(setPosts)
    if (user) api.isMember(id, user.id).then(setMember)
  }, [id, user?.id, tick])

  if (group === undefined) return <Spinner label="جارٍ تحميل المجموعة" />
  if (group === null) return <Card className="p-8 text-center"><h1 className="text-xl">لم يُعثر على المجموعة</h1><Link to="/groups" className="mt-2 inline-block text-sm text-primary hover:underline">كل المجموعات</Link></Card>

  async function toggle() {
    try { const now = await api.toggleMembership(group!.id); setMember(now); push(now ? 'انضممت إلى المجموعة.' : 'غادرت المجموعة.'); setTick(t => t + 1) }
    catch (e: any) { push(e.message, 'error') }
  }

  return (
    <div>
      <Link to="/groups" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowRight className="h-4 w-4" /> المجموعات</Link>
      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <div>
          <PageHeader eyebrow={group.privacy === 'private' ? 'مجموعة خاصة' : 'مجموعة عامة'} title={group.name} description={group.description}
            action={user ? <Button variant={member ? 'outline' : 'primary'} onClick={toggle}>{member ? 'غادر المجموعة' : 'انضم إلى المجموعة'}</Button> : <Link to="/signin"><Button>سجّل الدخول للانضمام</Button></Link>} />
          {group.privacy === 'private' && !member && user ? (
            <Card className="p-6 text-sm text-muted-foreground"><Lock className="mb-2 h-4 w-4" /> هذه مجموعة خاصة. انضم إليها للاطّلاع على النقاش.</Card>
          ) : (
            <>
              <Tabs active={tab} onChange={id => setTab(id as any)} tabs={[{ id: 'discussion', label: 'النقاش', count: posts.length }, { id: 'members', label: 'الأعضاء', count: members.length }]} />
              {tab === 'discussion' ? (
                <div className="mt-4 space-y-3">
                  {member ? <Composer groupId={group.id} onPosted={() => setTick(t => t + 1)} /> : <p className="text-sm text-muted-foreground">انضم إلى المجموعة لتتمكن من النشر.</p>}
                  {posts.length === 0 && <Card className="p-6 text-sm text-muted-foreground">لا يوجد نقاش بعد.</Card>}
                  {posts.map(p => <PostCard key={p.id} post={p} author={profiles.find(x => x.id === p.user_id)} book={book || undefined} />)}
                </div>
              ) : (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {members.map(m => (
                    <Card key={m.id} className="flex items-center gap-3 p-3">
                      <Avatar name={m.display_name} src={m.avatar_url} size={34} />
                      <div className="min-w-0">
                        <Link to={`/reader/${m.id}`} className="block truncate text-sm font-medium hover:text-primary">{m.display_name}</Link>
                        <p className="text-[11px] text-muted-foreground">{m.city || 'الموقع خاص'}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
        <aside>
          <Card className="p-4">
            <h2 className="mb-3 flex items-center gap-1.5 font-serif text-sm font-semibold"><Users className="h-4 w-4" /> كتاب المجموعة</h2>
            {book ? (
              <Link to={`/book/${book.id}`} className="flex gap-3 hover:text-primary">
                <BookCover book={book} width={52} />
                <div className="min-w-0"><p className="truncate font-serif text-sm">{book.title}</p><p className="truncate text-[11px] text-muted-foreground">{book.author}</p></div>
              </Link>
            ) : <p className="text-xs text-muted-foreground">لم يُحدّد كتاب.</p>}
          </Card>
          <Card className="mt-4 p-4">
            <p className="text-xs text-muted-foreground">{members.length === 1 ? 'عضو واحد' : `عدد الأعضاء: ${formatNumber(members.length)}`}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {members.slice(0, 8).map(m => <Avatar key={m.id} name={m.display_name} src={m.avatar_url} size={26} />)}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}
