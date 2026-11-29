import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { BookCard } from '@/components/book'
import { api } from '@/lib/api'
import type { Book } from '@/lib/types'

export default function Library() {
  const [params, setParams] = useSearchParams()
  const [books, setBooks] = useState<Book[] | null>(null)
  const [q, setQ] = useState(params.get('q') || '')
  const [genre, setGenre] = useState(params.get('genre') || 'All')
  const [sort, setSort] = useState(params.get('sort') || 'title')
  const [lang, setLang] = useState('All')

  useEffect(() => { api.listBooks().then(setBooks) }, [])

  const genres = useMemo(() => ['All', ...Array.from(new Set((books || []).map(b => b.genre))).sort()], [books])
  const langs = useMemo(() => ['All', ...Array.from(new Set((books || []).map(b => b.language))).sort()], [books])

  const results = useMemo(() => {
    let r = (books || []).filter(b => {
      const t = q.trim().toLowerCase()
      const matchQ = !t || b.title.toLowerCase().includes(t) || b.author.toLowerCase().includes(t) || b.genre.toLowerCase().includes(t)
      const matchG = genre === 'All' || b.genre === genre
      const matchL = lang === 'All' || b.language === lang
      return matchQ && matchG && matchL
    })
    r = [...r].sort((a, b) =>
      sort === 'rating' ? b.rating - a.rating :
      sort === 'year' ? (b.year || 0) - (a.year || 0) :
      sort === 'pages' ? (a.pages || 0) - (b.pages || 0) : a.title.localeCompare(b.title))
    return r
  }, [books, q, genre, lang, sort])

  useEffect(() => {
    const next = new URLSearchParams()
    if (q) next.set('q', q); if (genre !== 'All') next.set('genre', genre); if (sort !== 'title') next.set('sort', sort)
    setParams(next, { replace: true })
  }, [q, genre, sort, setParams])

  return (
    <div>
      <PageHeader eyebrow="Catalogue" title="Library" description="Every book on Sam, searchable by title, author, genre and language." />
      <Card className="mb-6 p-4">
        <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search titles, authors, genres" className="pl-9" aria-label="Search the library" />
          </div>
          <Select value={genre} onChange={e => setGenre(e.target.value)} aria-label="Filter by genre">
            {genres.map(g => <option key={g} value={g}>{g === 'All' ? 'All genres' : g}</option>)}
          </Select>
          <Select value={lang} onChange={e => setLang(e.target.value)} aria-label="Filter by language">
            {langs.map(l => <option key={l} value={l}>{l === 'All' ? 'All languages' : l}</option>)}
          </Select>
          <Select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort order">
            <option value="title">Title A–Z</option>
            <option value="rating">Highest rated</option>
            <option value="year">Newest</option>
            <option value="pages">Shortest read</option>
          </Select>
        </div>
        {(q || genre !== 'All' || lang !== 'All') && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{results.length} result{results.length === 1 ? '' : 's'}</span>
            <Button variant="ghost" size="sm" onClick={() => { setQ(''); setGenre('All'); setLang('All') }}><X className="h-3 w-3" /> Clear</Button>
          </div>
        )}
      </Card>

      {!books ? <Spinner label="Loading catalogue" /> : results.length === 0 ? (
        <EmptyState icon={<Search className="h-6 w-6" />} title="No books match" description="Try a broader search term, or clear the filters." action={<Button onClick={() => { setQ(''); setGenre('All'); setLang('All') }}>Clear filters</Button>} />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{results.map(b => <BookCard key={b.id} book={b} />)}</div>
      )}

      <div className="mt-10 flex flex-wrap gap-2">
        {genres.filter(g => g !== 'All').map(g => (
          <button key={g} onClick={() => setGenre(g)}><Badge variant="outline" className="hover:bg-secondary">{g}</Badge></button>
        ))}
      </div>
    </div>
  )
}
