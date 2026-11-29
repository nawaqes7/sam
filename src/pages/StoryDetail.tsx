import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Badge, Card, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import type { Story } from '@/lib/types'

export default function StoryDetail() {
  const { slug = '' } = useParams()
  const [story, setStory] = useState<Story | null | undefined>(undefined)
  useEffect(() => { api.getStory(slug).then(setStory) }, [slug])
  if (story === undefined) return <Spinner label="Loading story" />
  if (story === null) return <Card className="p-8 text-center"><h1 className="text-xl">Story not found</h1><Link to="/stories" className="mt-2 inline-block text-sm text-primary hover:underline">All stories</Link></Card>
  return (
    <article className="mx-auto max-w-2xl">
      <Link to="/stories" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Stories</Link>
      <Badge variant="outline">{story.genre}</Badge>
      <h1 className="mt-2 font-serif text-3xl leading-tight">{story.title}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{story.summary}</p>
      <div className="mt-8 space-y-10">
        {story.parts.map(p => (
          <section key={p.id}>
            <h2 className="font-serif text-lg text-primary">{p.title}</h2>
            <div className="prose-reader mt-3">{p.body.split('\n').filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}</div>
          </section>
        ))}
      </div>
    </article>
  )
}
