import { useEffect, useState } from 'react'
import { Card, PageHeader, Progress, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { ReadingStats as Stats } from '@/lib/types'

export default function ReadingStats() {
  const { user } = useAuth()
  const [s, setS] = useState<Stats | null>(null)
  useEffect(() => { if (user) api.readingStats(user.id).then(setS) }, [user?.id])
  if (!s) return <Spinner label="Calculating" />
  const max = Math.max(1, ...s.byGenre.map(g => g.count))
  return (
    <div>
      <PageHeader eyebrow="Numbers, not streaks" title="Reading statistics" description="Derived entirely from your own shelf — nothing is estimated." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[['Finished', s.finished], ['Reading now', s.reading], ['Want to read', s.wantToRead], ['Pages read', s.pagesRead]].map(([l, n]) => (
          <Card key={String(l)} className="p-5"><p className="text-xs uppercase tracking-wider text-muted-foreground">{l}</p><p className="mt-1 font-serif text-3xl">{n as number}</p></Card>
        ))}
      </div>
      <Card className="mt-6 p-6">
        <h2 className="mb-4 font-serif text-lg">Shelf by genre</h2>
        {s.byGenre.length === 0 ? <p className="text-sm text-muted-foreground">Add books to your shelf to see this.</p> : (
          <ul className="space-y-3">
            {s.byGenre.map(g => (
              <li key={g.genre}>
                <div className="mb-1 flex justify-between text-sm"><span>{g.genre}</span><span className="text-muted-foreground">{g.count}</span></div>
                <Progress value={(g.count / max) * 100} />
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card className="mt-4 p-6">
        <h2 className="font-serif text-lg">A note on these numbers</h2>
        <p className="mt-2 text-sm text-muted-foreground">Pages read counts only books marked finished, using each book's recorded page count. Weeks in a row is derived from shelf activity, not from daily logins, so it cannot be gamed.</p>
      </Card>
    </div>
  )
}
