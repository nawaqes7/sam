import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, PenLine, Trash2 } from 'lucide-react'
import { Badge, Button, Card, EmptyState, PageHeader, Spinner, useToast } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Article } from '@/lib/types'
import { timeAgo } from '@/lib/slug'

export default function MyArticles() {
  const { user } = useAuth()
  const { push } = useToast()
  const [items, setItems] = useState<Article[] | null>(null)
  async function load() { if (user) setItems(await api.listArticles({ authorId: user.id, includeDrafts: true })) }
  useEffect(() => { load() /* eslint-disable-next-line */ }, [user?.id])

  if (!items) return <Spinner label="Loading your writing" />
  return (
    <div>
      <PageHeader eyebrow="Your writing" title="My articles" description="Drafts are private; published pieces appear on the essays page."
        action={<Link to="/articles/write"><Button><PenLine className="h-4 w-4" /> New article</Button></Link>} />
      {items.length === 0 ? (
        <EmptyState icon={<PenLine className="h-6 w-6" />} title="No articles yet" description="Write a review, a reading note, or an argument with a book." action={<Link to="/articles/write"><Button>Start writing</Button></Link>} />
      ) : (
        <div className="space-y-2">
          {items.map(a => (
            <Card key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Link to={`/articles/${a.slug}`} className="truncate font-serif text-base hover:text-primary">{a.title}</Link>
                  <Badge variant={a.status === 'published' ? 'success' : 'outline'}>{a.status}</Badge>
                </div>
                <p className="mt-0.5 text-[11px] text-muted-foreground"><Eye className="inline h-3 w-3" /> {a.views} views · updated {timeAgo(a.created_at)}</p>
              </div>
              <div className="flex gap-1">
                <Link to={`/articles/edit/${a.id}`}><Button size="sm" variant="outline"><Pencil className="h-3.5 w-3.5" /> Edit</Button></Link>
                <Button size="icon" variant="ghost" aria-label="Delete"
                  onClick={async () => { if (!confirm('Delete this article?')) return; try { await api.deleteArticle(a.id); push('Deleted.'); load() } catch (e: any) { push(e.message, 'error') } }}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
