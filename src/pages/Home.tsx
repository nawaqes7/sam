import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, Compass, MapPin, MessageSquare, PenLine, Quote as QuoteIcon, Search, Sparkles, Users } from 'lucide-react'
import { Badge, Button, Card, SectionTitle, Stars } from '@/components/ui'
import { BookCard, BookCover } from '@/components/book'
import { api } from '@/lib/api'
import type { Article, Book, Post, Profile, Quote } from '@/lib/types'
import { formatNumber, timeAgo } from '@/lib/slug'

export default function Home() {
  const [books, setBooks] = useState<Book[]>([])
  const [articles, setArticles] = useState<Article[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [posts, setPosts] = useState<Post[]>([])

  useEffect(() => {
    api.listBooks().then(setBooks)
    api.listArticles().then(setArticles)
    api.listProfiles().then(setProfiles)
    api.listQuotes().then(setQuotes)
    api.listPosts().then(setPosts)
  }, [])

  const featured = books.slice(0, 6)
  const byId = (id: string) => profiles.find(p => p.id === id)

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-2xl border border-border bg-secondary/40 px-6 py-12 sm:px-10 sm:py-16">
        <div className="relative z-10 max-w-2xl">
          <Badge variant="accent"><Sparkles className="me-1 h-3 w-3" /> منصّة للقراءة، لا موجز منشورات</Badge>
          <h1 className="mt-4 font-serif text-3xl leading-tight sm:text-5xl">
            اقرأ بتعمّق، <span className="text-primary">ثم تحدث عنه</span> مع من فعل ذلك أيضًا.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            تابع ما تقرأه، وأنشئ رفًا ذا معنى، واعثر على قرّاء بالقرب منك يشاركونك الكتاب نفسه حرفيًا.
            صُمّمت صُحبة للقراءة المتأنية والحوار الممتد.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/library"><Button size="lg">تصفّح المكتبة <ArrowLeft className="h-4 w-4" /></Button></Link>
            <Link to="/signup"><Button size="lg" variant="outline">أنشئ حسابًا</Button></Link>
          </div>
          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {[
              ['كتابًا في الفهرس', formatNumber(books.length)],
              ['قارئًا', formatNumber(profiles.length)],
              ['مقالًا منشورًا', formatNumber(articles.length)],
              ['اقتباسًا محفوظًا', formatNumber(quotes.length)],
            ].map(([label, n]) => (
              <div key={String(label)}>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
                <dd className="font-serif text-xl">{n as string}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="pointer-events-none absolute -right-16 top-8 hidden rotate-6 gap-3 lg:flex">
          {books.slice(0, 3).map(b => <BookCover key={b.id} book={b} width={132} />)}
        </div>
      </section>

      <section>
        <SectionTitle action={<Link to="/library" className="text-sm text-primary hover:underline">كل الكتب</Link>}>على الرف هذا الأسبوع</SectionTitle>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map(b => <BookCard key={b.id} book={b} />)}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: BookOpen, title: 'أرففك', text: 'للقراءة لاحقًا، وقيد القراءة، ومقروءة؛ مع حفظ تقدّمك حتى بعد تحديث الصفحة.', to: '/bookshelf' },
          { icon: MapPin, title: 'قرّاء بالقرب منك', text: 'اكتشف الكتب التي يقرأها أهل مدينتك، بحسب النوع والقرّاء.', to: '/map' },
          { icon: MessageSquare, title: 'المجموعات والنقاش', text: 'نوادي قراءة ونقاشات مرتبطة بكتاب بعينه.', to: '/groups' },
          { icon: PenLine, title: 'انشر كتاباتك', text: 'مقالات ومراجعات وملاحظات قراءة بمحرر متكامل.', to: '/articles/write' },
        ].map(f => (
          <Card key={f.title} className="p-5">
            <f.icon className="h-5 w-5 text-primary" />
            <h3 className="mt-3 font-serif text-base">{f.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
            <Link to={f.to} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">افتح <ArrowLeft className="h-3 w-3" /></Link>
          </Card>
        ))}
      </section>

      <section className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <SectionTitle action={<Link to="/articles" className="text-sm text-primary hover:underline">كل المقالات</Link>}>أحدث الكتابات</SectionTitle>
          <div className="space-y-4">
            {articles.slice(0, 3).map(a => (
              <Card key={a.id} className="p-5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{byId(a.author_id)?.display_name || 'مساهم'}</span>
                  <span>·</span><span>{timeAgo(a.published_at || a.created_at)}</span>
                </div>
                <Link to={`/articles/${a.slug}`}><h3 className="mt-1 font-serif text-lg hover:text-primary">{a.title}</h3></Link>
                <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{a.excerpt}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{a.tags.map(t => <Badge key={t} variant="outline">#{t}</Badge>)}</div>
              </Card>
            ))}
          </div>
        </div>
        <aside className="space-y-4">
          <Card className="p-5">
            <QuoteIcon className="h-5 w-5 text-primary" />
            <blockquote className="mt-2 font-serif text-[15px] leading-relaxed">“{quotes[0]?.text || 'ينبغي للكتاب أن يكون الفأس التي تكسر البحر المتجمّد في داخلنا.'}”</blockquote>
            <p className="mt-2 text-xs text-muted-foreground">— {quotes[0]?.author}</p>
            <Link to="/quotes" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">مزيد من الاقتباسات المحفوظة</Link>
          </Card>
          <Card className="p-5">
            <h3 className="font-serif text-base">قرّاء لمتابعتهم</h3>
            <ul className="mt-3 space-y-3">
              {profiles.slice(1, 4).map(p => (
                <li key={p.id}>
                  <Link to={`/reader/${p.id}`} className="flex items-start gap-2.5 hover:text-primary">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
                      {p.display_name.split(' ').map(w => w[0]).join('')}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{p.display_name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{p.city}, {p.country}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/map" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"><MapPin className="h-3 w-3" /> افتح خريطة القرّاء</Link>
          </Card>
          <Card className="p-5">
            <h3 className="font-serif text-base">أحدث منشورات المجتمع</h3>
            <ul className="mt-3 space-y-3">
              {posts.slice(0, 3).map(p => (
                <li key={p.id} className="text-sm">
                  <Link to={`/reader/${p.user_id}`} className="font-medium hover:text-primary">{byId(p.user_id)?.display_name}</Link>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{p.content}</p>
                </li>
              ))}
            </ul>
            <Link to="/social" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"><Users className="h-3 w-3" /> انتقل إلى موجز المنشورات</Link>
          </Card>
        </aside>
      </section>

      <section className="rounded-2xl border border-border bg-primary px-6 py-10 text-primary-foreground sm:px-10">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-2xl">أنشئ سجلًا للقراءة يخصك حقًا</h2>
            <p className="mt-2 max-w-xl text-sm text-primary-foreground/80">لا سلاسل إنجاز عليك الحفاظ عليها، ولا موجزًا تحكمه الخوارزميات. كتبك وتقدّمك والقرّاء الذين يرافقونك فحسب.</p>
          </div>
          <div className="flex gap-2">
            <Link to="/signup"><Button variant="secondary">أنشئ حسابًا</Button></Link>
            <Link to="/discovery"><Button variant="ghost" className="text-primary-foreground hover:bg-white/10"><Compass className="h-4 w-4" /> استكشف</Button></Link>
          </div>
        </div>
      </section>
    </div>
  )
}
