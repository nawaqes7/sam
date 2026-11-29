import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import { Button, Card, PageHeader, Spinner, Tabs } from '@/components/ui'
import { Composer, PostCard } from '@/components/social/PostCard'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Book, Group, Post, Profile } from '@/lib/types'

export default function Social() {
  const { user } = useAuth()
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [books, setBooks] = useState<Book[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [tab, setTab] = useState<'all' | 'following'>('all')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    Promise.all([api.listPosts(), api.listProfiles(), api.listBooks(), api.listGroups()]).then(([p, pr, b, g]) => {
      setPosts(p); setProfiles(pr); setBooks(b); setGroups(g)
    })
  }, [tick])

  const followingIds = profiles.length && user ? [] : []
  const shown = posts ? (tab === 'following' && user ? posts.filter(p => p.user_id === user.id) : posts) : []

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div>
        <PageHeader eyebrow="Community" title="The reading feed" description="Notes, questions and half-finished thoughts from readers you follow." />
        <div className="mb-4"><Composer onPosted={() => setTick(t => t + 1)} /></div>
        <Tabs active={tab} onChange={id => setTab(id as any)} tabs={[{ id: 'all', label: 'Everyone', count: posts?.length }, { id: 'following', label: 'Your posts' }]} />
        {!posts ? <Spinner label="Loading feed" /> : (
          <div className="mt-4 space-y-3">
            {shown.length === 0 && <Card className="p-6 text-sm text-muted-foreground">No posts yet. Be the first to say something.</Card>}
            {shown.map(p => (
              <PostCard key={p.id} post={p}
                author={profiles.find(x => x.id === p.user_id)}
                book={books.find(b => b.id === p.book_id)}
                groupName={groups.find(g => g.id === p.group_id)?.name} />
            ))}
          </div>
        )}
      </div>
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <Card className="p-4">
          <h2 className="font-serif text-sm font-semibold">Readers here</h2>
          <ul className="mt-3 space-y-2.5">
            {profiles.slice(0, 6).map(p => (
              <li key={p.id}>
                <Link to={`/reader/${p.id}`} className="flex items-center gap-2 hover:text-primary">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-primary/15 text-[10px] font-semibold text-primary">{p.display_name.split(' ').map(w => w[0]).join('')}</span>
                  <span className="min-w-0"><span className="block truncate text-xs font-medium">{p.display_name}</span><span className="block truncate text-[10px] text-muted-foreground">{p.city}</span></span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/map" className="mt-3 block text-xs text-primary hover:underline">See them on a map →</Link>
        </Card>
        <Card className="p-4">
          <h2 className="font-serif text-sm font-semibold">Groups</h2>
          <ul className="mt-2 space-y-1.5">
            {groups.map(g => <li key={g.id}><Link to={`/groups/${g.id}`} className="block truncate text-xs text-muted-foreground hover:text-primary">{g.name}</Link></li>)}
          </ul>
          <Link to="/groups" className="mt-3 block text-xs text-primary hover:underline">All groups →</Link>
        </Card>
      </aside>
    </div>
  )
}
