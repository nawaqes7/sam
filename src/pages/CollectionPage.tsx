import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Badge, Card, PageHeader, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import type { CollectionItem } from '@/lib/types'
import { formatDate } from '@/lib/slug'

const meta: Record<string, { eyebrow: string; title: string; blurb: string }> = {
  scientists: { eyebrow: 'العلوم والأبحاث', title: 'علماء', blurb: 'أشخاص غيّرت أعمالهم نظرتنا إلى العالم، والكتب التي خلّفوها.' },
  'social-activists': { eyebrow: 'التغيير', title: 'نشطاء اجتماعيون', blurb: 'منظّمون ومعلّمون تحوّل رفضهم إلى نهج راسخ.' },
  'freedom-fighters': { eyebrow: 'التاريخ', title: 'مناضلو الحرية', blurb: 'كانوا كتّابًا أولًا في الغالب؛ وكتبهم تروي الباقي.' },
  'life-stories': { eyebrow: 'حكايات من الحياة', title: 'حكايات من الحياة', blurb: 'مقالات قصيرة عن تجارب القراءة في الحياة اليومية.' },
  'community-stories': { eyebrow: 'المجتمع', title: 'حكايات المجتمع', blurb: 'مبادرات بناها القرّاء معًا، غالبًا بلا ميزانية.' },
  'from-page-to-screen': { eyebrow: 'الاقتباس', title: 'من الصفحة إلى الشاشة', blurb: 'ما يحتفظ به الفيلم، وما لا يقدر عليه إلاّ النص الروائي.' },
  events: { eyebrow: 'اللقاءات', title: 'الفعاليات', blurb: 'قراءات جهرية، وتبادل للكتب، ولقاءات صغيرة.' },
  publishers: { eyebrow: 'النشر', title: 'الناشرون', blurb: 'دور نشر مستقلة تستقبل المشاركات.' },
  news: { eyebrow: 'الأخبار', title: 'الأخبار والمدونة', blurb: 'ملاحظات عن عالم القراءة، تُكتب هنا.' },
}

export default function CollectionPage({ kind }: { kind: string }) {
  const { slug } = useParams()
  const [items, setItems] = useState<CollectionItem[] | null>(null)
  const [single, setSingle] = useState<CollectionItem | null | undefined>(undefined)
  const info = meta[kind] || { eyebrow: 'مجموعة', title: 'مجموعة', blurb: '' }

  useEffect(() => {
    api.listCollection(kind).then(setItems)
    if (slug) api.getCollectionItem(kind, slug).then(setSingle)
  }, [kind, slug])

  if (slug) {
    if (single === undefined) return <Spinner label="جارٍ التحميل" />
    if (single === null) return <Card className="p-8 text-center"><h1 className="text-xl">لم يُعثر على المحتوى</h1><Link to={`/${kind}`} className="mt-2 inline-block text-sm text-primary hover:underline">العودة إلى {info.title}</Link></Card>
    return (
      <article className="mx-auto max-w-2xl">
        <Link to={`/${kind}`} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowRight className="h-4 w-4" /> {info.title}</Link>
        <h1 className="font-serif text-3xl leading-tight">{single.title}</h1>
        <p className="mt-2 text-xs text-muted-foreground">{formatDate(single.date)}{single.meta ? ` · ${Object.values(single.meta).join(' · ')}` : ''}</p>
        <div className="prose-reader mt-6">{single.body.split('\n').filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}</div>
      </article>
    )
  }

  if (!items) return <Spinner label="جارٍ التحميل" />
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
            <Link to={`/${kind}/${it.slug}`} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">اقرأ <ArrowLeft className="h-3 w-3" /></Link>
          </Card>
        ))}
      </div>
    </div>
  )
}
