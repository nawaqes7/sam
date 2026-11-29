import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Badge, Card, Input, PageHeader, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import type { Book } from '@/lib/types'
import { formatNumber } from '@/lib/slug'

export default function Authors() {
  const [books, setBooks] = useState<Book[] | null>(null)
  const [q, setQ] = useState('')
  useEffect(() => { api.listBooks().then(setBooks) }, [])
  const authors = useMemo(() => {
    const m = new Map<string, Book[]>()
    ;(books || []).forEach(b => m.set(b.author, [...(m.get(b.author) || []), b]))
    return Array.from(m.entries()).filter(([a]) => !q || a.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a[0].localeCompare(b[0]))
  }, [books, q])
  if (!books) return <Spinner label="جارٍ تحميل المؤلفين" />
  return (
    <div>
      <PageHeader eyebrow="القرّاء والمؤلفون" title="المؤلفون" description={`يضمّ رفّ المكتبة مؤلفي ${formatNumber(authors.length)} عملًا.`} />
      <div className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن المؤلفين" className="pe-9" aria-label="ابحث عن المؤلفين" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {authors.map(([name, list]) => (
          <Card key={name} className="p-5">
            <h2 className="font-serif text-lg">{name}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{formatNumber(list.length)} من الكتب · {Array.from(new Set(list.map(b => b.genre))).join('، ')}</p>
            <ul className="mt-2 space-y-1">
              {list.slice(0, 3).map(b => (
                <li key={b.id}><Link to={`/book/${b.id}`} className="block truncate text-xs text-muted-foreground hover:text-primary">{b.title}</Link></li>
              ))}
            </ul>
            {list[0]?.language && <Badge variant="outline" className="mt-2">{list[0].language}</Badge>}
          </Card>
        ))}
      </div>
    </div>
  )
}
