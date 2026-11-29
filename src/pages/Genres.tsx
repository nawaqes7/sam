import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge, Card, PageHeader, Spinner } from '@/components/ui'
import { BookCard } from '@/components/book'
import { api } from '@/lib/api'
import type { Book } from '@/lib/types'

const toSlug = (s: string) => s.toLowerCase().replace(/\s+/g, '-')
export default function Genres() {
  const { slug } = useParams()
  const [books, setBooks] = useState<Book[] | null>(null)
  useEffect(() => { api.listBooks().then(setBooks) }, [])
  if (!books) return <Spinner label="Loading genres" />
  const groups = new Map<string, Book[]>()
  books.forEach(b => groups.set(b.genre, [...(groups.get(b.genre) || []), b]))
  const selected = slug ? Array.from(groups.keys()).find(g => toSlug(g) === slug) : undefined

  if (selected) {
    return (
      <div>
        <PageHeader eyebrow="Genre" title={selected} description={`${groups.get(selected)!.length} titles in this genre.`} />
        <div className="mb-6 flex flex-wrap gap-2">
          {Array.from(groups.keys()).map(g => <Link key={g} to={`/genres/${toSlug(g)}`}><Badge variant={g === selected ? 'default' : 'outline'}>{g}</Badge></Link>)}
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{groups.get(selected)!.map(b => <BookCard key={b.id} book={b} />)}</div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader eyebrow="Browse" title="Genres" description="Every shelf on the platform, with what is on it." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from(groups.entries()).sort().map(([g, list]) => (
          <Link key={g} to={`/genres/${toSlug(g)}`}>
            <Card className="h-full p-5 hover:border-primary/50 hover:bg-secondary/40">
              <h2 className="font-serif text-lg">{g}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{list.length} title{list.length === 1 ? '' : 's'}</p>
              <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{list.slice(0, 3).map(b => b.title).join(' · ')}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
