import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Eye, Pencil } from 'lucide-react'
import { Badge, Button, Card, Spinner } from '@/components/ui'
import { Avatar } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Article, Profile } from '@/lib/types'
import { formatDate } from '@/lib/slug'
import { formatNumber } from '@/lib/slug'

export default function ArticleDetail() {
  const { slug = '' } = useParams()
  const { user } = useAuth()
  const [article, setArticle] = useState<Article | null | undefined>(undefined)
  const [author, setAuthor] = useState<Profile | null>(null)

  useEffect(() => {
    api.getArticle(slug).then(a => { setArticle(a); if (a) { api.getProfile(a.author_id).then(setAuthor); api.viewArticle(a.id) } })
  }, [slug])

  if (article === undefined) return <Spinner label="جارٍ تحميل المقال" />
  if (article === null) return <Card className="p-8 text-center"><h1 className="text-xl">لم يُعثر على المقال</h1><Link to="/articles" className="mt-2 inline-block text-sm text-primary hover:underline">كل المقالات</Link></Card>

  const blocks = article.content.split('\n').filter(Boolean)
  return (
    <article className="mx-auto max-w-3xl">
      <Link to="/articles" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowRight className="h-4 w-4" /> المقالات</Link>
      <header className="border-b border-border pb-5">
        <div className="flex flex-wrap gap-1.5">{article.tags.map(t => <Badge key={t} variant="outline">#{t}</Badge>)}</div>
        <h1 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">{article.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{article.excerpt}</p>
        <div className="mt-4 flex items-center gap-3">
          <Avatar name={author?.display_name || 'مساهم'} src={author?.avatar_url} size={36} />
          <div className="text-sm">
            <Link to={`/reader/${author?.id}`} className="font-medium hover:text-primary">{author?.display_name || 'مساهم'}</Link>
            <p className="text-xs text-muted-foreground">{formatDate(article.published_at || article.created_at)} · <Eye className="inline h-3 w-3" /> {formatNumber(article.views)}</p>
          </div>
          {user?.id === article.author_id && <Link to={`/articles/edit/${article.id}`} className="ms-auto"><Button variant="outline" size="sm"><Pencil className="h-3.5 w-3.5" />تعديل</Button></Link>}
        </div>
      </header>
      <div className="prose-reader mt-6">
        {blocks.map((b, i) => b.startsWith('## ') ? <h2 key={i}>{b.replace('## ', '')}</h2> : <p key={i}>{b}</p>)}
      </div>
    </article>
  )
}
