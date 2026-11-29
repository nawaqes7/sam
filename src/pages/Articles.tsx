import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PenLine, Search } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, PageHeader, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import type { Article, Profile } from '@/lib/types'
import { timeAgo } from '@/lib/slug'

export default function Articles() {
  const [articles, setArticles] = useState<Article[] | null>(null)
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [q, setQ] = useState('')
  const [tag, setTag] = useState('')

  useEffect(() => { api.listArticles().then(setArticles); api.listProfiles().then(setProfiles) }, [])
  const tags = useMemo(() => Array.from(new Set((articles || []).flatMap(a => a.tags))), [articles])
  const list = useMemo(() => (articles || []).filter(a =>
    (!q || a.title.toLowerCase().includes(q.toLowerCase()) || a.excerpt.toLowerCase().includes(q.toLowerCase())) &&
    (!tag || a.tags.includes(tag))), [articles, q, tag])

  return (
    <div>
      <PageHeader eyebrow="Writing" title="Essays & reading notes" description="Long-form pieces by readers on Sam. No engagement bait, no listicles."
        action={<Link to="/articles/write"><Button><PenLine className="h-4 w-4" /> Write</Button></Link>} />
      <div className="mb-5 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search essays" className="pl-9" aria-label="Search essays" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setTag('')}><Badge variant={tag ? 'outline' : 'default'}>All</Badge></button>
          {tags.map(t => <button key={t} onClick={() => setTag(t === tag ? '' : t)}><Badge variant={tag === t ? 'default' : 'outline'}>#{t}</Badge></button>)}
        </div>
      </div>
      {!articles ? <Spinner label="Loading essays" /> : list.length === 0 ? (
        <EmptyState icon={<PenLine className="h-6 w-6" />} title="Nothing published here yet" description="Be the first to publish a piece on this platform." action={<Link to="/articles/write"><Button>Start writing</Button></Link>} />
      ) : (
        <div className="space-y-4">
          {list.map(a => (
            <Card key={a.id} className="p-5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground/80">{profiles.find(p => p.id === a.author_id)?.display_name || 'Contributor'}</span>
                <span>·</span><span>{timeAgo(a.published_at || a.created_at)}</span><span>·</span><span>{a.views} views</span>
              </div>
              <Link to={`/articles/${a.slug}`}><h2 className="mt-1 font-serif text-xl hover:text-primary">{a.title}</h2></Link>
              <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{a.excerpt}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{a.tags.map(t => <Badge key={t} variant="outline">#{t}</Badge>)}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
