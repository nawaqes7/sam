import { useEffect, useState } from 'react'
import { Card, PageHeader, Progress, Spinner } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { ReadingStats as Stats } from '@/lib/types'
import { formatNumber } from '@/lib/slug'

export default function ReadingStats() {
  const { user } = useAuth()
  const [s, setS] = useState<Stats | null>(null)
  useEffect(() => { if (user) api.readingStats(user.id).then(setS) }, [user?.id])
  if (!s) return <Spinner label="جارٍ الحساب" />
  const max = Math.max(1, ...s.byGenre.map(g => g.count))
  return (
    <div>
      <PageHeader eyebrow="أرقام لا سلاسل متواصلة" title="إحصاءات القراءة" description="مستمدة بالكامل من رفّك، دون أي تقديرات." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[['أنهيتها', s.finished], ['أقرأها الآن', s.reading], ['أرغب في قراءتها', s.wantToRead], ['الصفحات المقروءة', s.pagesRead]].map(([l, n]) => (
          <Card key={String(l)} className="p-5"><p className="text-xs uppercase tracking-wider text-muted-foreground">{l}</p><p className="mt-1 font-serif text-3xl">{formatNumber(n as number)}</p></Card>
        ))}
      </div>
      <Card className="mt-6 p-6">
        <h2 className="mb-4 font-serif text-lg">الرف حسب النوع الأدبي</h2>
        {s.byGenre.length === 0 ? <p className="text-sm text-muted-foreground">أضف كتبًا إلى رفّك لعرض هذه الإحصاءات.</p> : (
          <ul className="space-y-3">
            {s.byGenre.map(g => (
              <li key={g.genre}>
                <div className="mb-1 flex justify-between text-sm"><span>{g.genre}</span><span className="text-muted-foreground">{formatNumber(g.count)}</span></div>
                <Progress value={(g.count / max) * 100} />
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card className="mt-4 p-6">
        <h2 className="font-serif text-lg">ملاحظة حول هذه الأرقام</h2>
        <p className="mt-2 text-sm text-muted-foreground">يحتسب عدد الصفحات الكتب التي وضعتَ عليها علامة «أنهيتها» فقط، وفق عدد الصفحات المسجل لكل كتاب. ويُستخلص عدد الأسابيع المتتالية من نشاط الرف، لا من تسجيل الدخول اليومي، ولا يمكن التحايل عليه.</p>
      </Card>
    </div>
  )
}
