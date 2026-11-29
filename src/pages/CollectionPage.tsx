import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Badge, Card, PageHeader, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import type { CollectionItem } from '@/lib/types'
import { formatDate } from '@/lib/slug'

const meta: Record<string, { eyebrow: string; title: string; blurb: string }> = {
  scientists: { eyebrow: 'Science & research', title: 'Scientists', blurb: 'People whose work changed how we see the world, and the books they left behind.' },
  'social-activists': { eyebrow: 'Change', title: 'Social activists', blurb: 'Organisers and teachers whose refusal became a structure.' },
  'freedom-fighters': { eyebrow: 'History', title: 'Freedom fighters', blurb: 'Writers first, in most cases. Their books explain the rest.' },
  'life-stories': { eyebrow: 'Life stories', title: 'Life stories', blurb: 'Short essays about ordinary reading lives.' },
  'community-stories': { eyebrow: 'Community', title: 'Community stories', blurb: 'Things readers built together, often with no budget.' },
  'from-page-to-screen': { eyebrow: 'Adaptation', title: 'From page to screen', blurb: 'What the film keeps, and what only the novel can do.' },
  events: { eyebrow: 'Meet', title: 'Events', blurb: 'Read-alouds, book swaps and small gatherings.' },
  publishers: { eyebrow: 'Publishing', title: 'Publishers', blurb: 'Independent presses with open submission windows.' },
  news: { eyebrow: 'News', title: 'News & blog', blurb: 'Notes on the reading world, written here.' },
}

export default function CollectionPage({ kind }: { kind: string }) {
  const { slug } = useParams()
  const [items, setItems] = useState<CollectionItem[] | null>(null)
  const [single, setSingle] = useState<CollectionItem | null | undefined>(undefined)
  const info = meta[kind] || { eyebrow: 'Collection', title: kind, blurb: '' }

  useEffect(() => {
    api.listCollection(kind).then(setItems)
    if (slug) api.getCollectionItem(kind, slug).then(setSingle)
  }, [kind, slug])

  if (slug) {
    if (single === undefined) return <Spinner label="Loading" />
    if (single === null) return <Card className="p-8 text-center"><h1 className="text-xl">Not found</h1><Link to={`/${kind}`} className="mt-2 inline-block text-sm text-primary hover:underline">All {info.title}</Link></Card>
    return (
      <article className="mx-auto max-w-2xl">
        <Link to={`/${kind}`} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> {info.title}</Link>
        <h1 className="font-serif text-3xl leading-tight">{single.title}</h1>
        <p className="mt-2 text-xs text-muted-foreground">{formatDate(single.date)}{single.meta ? ` · ${Object.values(single.meta).join(' · ')}` : ''}</p>
        <div className="prose-reader mt-6">{single.body.split('\n').filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}</div>
      </article>
    )
  }

  if (!items) return <Spinner label="Loading" />
  return (
    <div>
      <PageHeader eyebrow={info.eyebrow} title={info.title} description={info.blurb} />
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map(it => (
          <Card key={it.id} className="p-5">
            <div className="flex items-start justify-between gap-2">
              <Link to={`/${kind}/${it.slug}`}><h2 className="font-serif text-lg hover:text-primary">{it.title}</h2></Link>
              {it.meta?.country && <Badge variant="outline">{it.meta.country}</Badge>}
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">{it.excerpt}</p>
            <p className="mt-2 text-[11px] text-muted-foreground">{formatDate(it.date)}</p>
            <Link to={`/${kind}/${it.slug}`} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">Read <ArrowRight className="h-3 w-3" /></Link>
          </Card>
        ))}
      </div>
    </div>
  )
}
