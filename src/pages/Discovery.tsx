import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, Compass, FlaskConical, MapPin, Quote, Users } from 'lucide-react'
import { Badge, Card, PageHeader, SectionTitle, Spinner } from '@/components/ui'
import { BookCard } from '@/components/book'
import { api } from '@/lib/api'
import type { Book, Group, Quote as Q, ResearchPaper } from '@/lib/types'
import { formatNumber } from '@/lib/slug'

export default function Discovery() {
  const [books, setBooks] = useState<Book[] | null>(null)
  const [groups, setGroups] = useState<Group[]>([])
  const [quotes, setQuotes] = useState<Q[]>([])
  const [papers, setPapers] = useState<ResearchPaper[]>([])

  useEffect(() => {
    api.listBooks().then(setBooks); api.listGroups().then(setGroups)
    api.listQuotes().then(setQuotes); api.listResearch().then(setPapers)
  }, [])
  if (!books) return <Spinner label="جارٍ التحضير" />

  const genres = Array.from(new Set(books.map(b => b.genre)))
  const top = [...books].sort((a, b) => b.rating - a.rating).slice(0, 6)

  const doors = [
    { icon: BookOpen, title: 'حسب النوع', text: `${formatNumber(genres.length)} رفوف للتصفّح`, to: '/genres' },
    { icon: Users, title: 'حسب المجموعة', text: `${formatNumber(groups.length)} حلقات للقراءة`, to: '/groups' },
    { icon: MapPin, title: 'حسب المكان', text: 'القرّاء الأقرب إليك', to: '/map' },
    { icon: FlaskConical, title: 'حسب الأبحاث', text: `${formatNumber(papers.length)} بحثًا`, to: '/research-papers' },
    { icon: Quote, title: 'حسب الاقتباس', text: `${formatNumber(quotes.length)} اقتباسًا محفوظًا`, to: '/quotes' },
    { icon: Compass, title: 'حسب القصص', text: 'قصص متسلسلة', to: '/stories' },
  ]

  return (
    <div>
      <PageHeader eyebrow="تجوّل" title="اكتشف" description="ستة مسارات للاستكشاف، دون أي خوارزمية توصية." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {doors.map(d => (
          <Link key={d.to} to={d.to}>
            <Card className="h-full p-5 transition-colors hover:border-primary/50 hover:bg-secondary/40">
              <d.icon className="h-5 w-5 text-primary" />
              <h2 className="mt-3 font-serif text-base">{d.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{d.text}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">استكشف <ArrowLeft className="h-3 w-3" /></span>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-12">
        <SectionTitle action={<Link to="/library" className="text-sm text-primary hover:underline">المكتبة</Link>}>الأعلى تقييمًا على «صُحبة»</SectionTitle>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{top.map(b => <BookCard key={b.id} book={b} />)}</div>
      </div>

      <div className="mt-12">
        <SectionTitle>الأنواع</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {genres.map(g => <Link key={g} to={`/genres/${g.toLowerCase().replace(/\s+/g, '-')}`}><Badge variant="outline" className="hover:bg-secondary">{g}</Badge></Link>)}
        </div>
      </div>
    </div>
  )
}
