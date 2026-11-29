import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { Badge, Card, PageHeader, Select, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import type { Book, Profile, ShelfItem } from '@/lib/types'

/**
 * Reader map.
 *
 * Rendered as a coordinate-plotted list rather than a tile map: no external
 * tile provider, no API key, no third-party tracking. Positions are derived
 * from each profile's stored latitude/longitude, so the picture is real data.
 */
export default function ReaderMap() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null)
  const [shelf, setShelf] = useState<ShelfItem[]>([])
  const [books, setBooks] = useState<Book[]>([])
  const [city, setCity] = useState('All')

  useEffect(() => {
    Promise.all([api.listProfiles(), api.listBooks()]).then(async ([p, b]) => {
      setProfiles(p); setBooks(b)
      const all: ShelfItem[] = []
      for (const prof of p) all.push(...(await api.listShelf(prof.id)))
      setShelf(all)
    })
  }, [])

  const cities = useMemo(() => ['All', ...Array.from(new Set((profiles || []).map(p => p.city).filter(Boolean) as string[])).sort()], [profiles])
  if (!profiles) return <Spinner label="Loading readers" />

  const located = profiles.filter(p => typeof p.lat === 'number' && typeof p.lng === 'number' && (city === 'All' || p.city === city))
  // Equirectangular projection into the SVG viewBox.
  const project = (lat: number, lng: number) => ({ x: ((lng + 180) / 360) * 100, y: ((90 - lat) / 180) * 60 })

  return (
    <div>
      <PageHeader eyebrow="Nearby" title="Reader map" description="Where readers are, and what they have open right now. Locations are city-level only and can be hidden in settings."
        action={<Select value={city} onChange={e => setCity(e.target.value)} aria-label="Filter by city">{cities.map(c => <option key={c} value={c}>{c === 'All' ? 'All cities' : c}</option>)}</Select>} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-3">
          <svg viewBox="0 0 100 60" className="w-full rounded-md bg-secondary/50" role="img" aria-label="World map of readers">
            <g fill="currentColor" className="text-border">
              {Array.from({ length: 7 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 10} x2={100} y2={i * 10} stroke="currentColor" strokeWidth={0.15} opacity={0.5} />)}
              {Array.from({ length: 13 }).map((_, i) => <line key={`v${i}`} x1={i * 8} y1={0} x2={i * 8} y2={60} stroke="currentColor" strokeWidth={0.15} opacity={0.5} />)}
            </g>
            {Array.from({ length: 60 }).map(() => null)}
            {located.map(p => {
              const { x, y } = project(p.lat!, p.lng!)
              return (
                <g key={p.id}>
                  <circle cx={x} cy={y} r={1.6} className="fill-primary" opacity={0.85} />
                  <circle cx={x} cy={y} r={3} className="fill-primary" opacity={0.18} />
                  <title>{`${p.display_name} — ${p.city}, ${p.country}`}</title>
                </g>
              )
            })}
          </svg>
          <p className="mt-2 px-1 text-[11px] text-muted-foreground">Equirectangular plot of {located.length} located reader{located.length === 1 ? '' : 's'} from stored profile coordinates. No third-party map tiles.</p>
        </Card>
        <div className="space-y-2">
          {located.map(p => {
            const reading = shelf.filter(s => s.user_id === p.id && s.status === 'reading').map(s => books.find(b => b.id === s.book_id)?.title).filter(Boolean)
            return (
              <Card key={p.id} className="p-3">
                <Link to={`/reader/${p.id}`} className="flex items-center justify-between gap-2 hover:text-primary">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{p.display_name}</p>
                    <p className="flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin className="h-3 w-3" /> {p.city}, {p.country}</p>
                  </div>
                  <Badge variant="outline">{reading.length} open</Badge>
                </Link>
                {reading.length > 0 && <p className="mt-1 truncate text-[11px] text-muted-foreground">Reading: {reading.join(', ')}</p>}
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
