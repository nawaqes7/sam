import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, PenLine } from 'lucide-react'
import { Badge, Button, Card, PageHeader, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import type { Story } from '@/lib/types'
import { timeAgo } from '@/lib/slug'

export default function Stories() {
  const [stories, setStories] = useState<Story[] | null>(null)
  useEffect(() => { api.listStories().then(setStories) }, [])
  if (!stories) return <Spinner label="Loading stories" />
  return (
    <div>
      <PageHeader eyebrow="Serialised" title="Stories" description="Fiction published in parts by readers on Sam."
        action={<Link to="/articles/write"><Button variant="outline"><PenLine className="h-4 w-4" /> Publish</Button></Link>} />
      <div className="grid gap-4 sm:grid-cols-2">
        {stories.map(s => (
          <Card key={s.id} className="p-5">
            <Badge variant="outline">{s.genre}</Badge>
            <Link to={`/stories/${s.slug}`}><h2 className="mt-2 font-serif text-xl hover:text-primary">{s.title}</h2></Link>
            <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{s.summary}</p>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground"><BookOpen className="h-3 w-3" /> {s.parts.length} part{s.parts.length === 1 ? '' : 's'} · {timeAgo(s.created_at)}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
