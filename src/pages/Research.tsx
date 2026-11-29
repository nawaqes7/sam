import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, FlaskConical } from 'lucide-react'
import { Badge, Button, Card, PageHeader, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import type { ResearchPaper } from '@/lib/types'
import { formatDate } from '@/lib/slug'

export default function Research() {
  const [papers, setPapers] = useState<ResearchPaper[] | null>(null)
  useEffect(() => { api.listResearch().then(setPapers) }, [])
  if (!papers) return <Spinner label="Loading research" />
  const approved = papers.filter(p => p.status === 'approved')
  const pending = papers.filter(p => p.status === 'pending')
  return (
    <div>
      <PageHeader eyebrow="Science & scholarship" title="Research papers" description="Community-submitted reading in cognitive science, linguistics, and the sociology of reading. Every entry is moderated before it appears."
        action={<Link to="/research-papers/submit"><Button>Submit a paper</Button></Link>} />
      <div className="space-y-3">
        {approved.map(p => (
          <Card key={p.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg">{p.title}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">{p.authors} · {formatDate(p.created_at)}</p>
              </div>
              <Badge variant="accent">{p.topic}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{p.abstract}</p>
            {p.url && <a href={p.url} target="_blank" rel="noreferrer noopener" className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline">Read the paper <ExternalLink className="h-3 w-3" /></a>}
          </Card>
        ))}
      </div>
      {pending.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 font-serif text-lg"><FlaskConical className="h-4 w-4" /> Awaiting moderation ({pending.length})</h2>
          <div className="space-y-2">
            {pending.map(p => (
              <Card key={p.id} className="p-4">
                <p className="text-sm font-medium">{p.title}</p>
                <p className="text-[11px] text-muted-foreground">{p.authors} · submitted {formatDate(p.created_at)}</p>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
