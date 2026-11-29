import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { Badge, Button, Card, EmptyState, PageHeader, Spinner, useToast } from '@/components/ui'
import { api } from '@/lib/api'
import type { Notification } from '@/lib/types'
import { timeAgo } from '@/lib/slug'

export default function Notifications() {
  const [items, setItems] = useState<Notification[] | null>(null)
  const { push } = useToast()
  const load = () => api.listNotifications().then(setItems)
  useEffect(() => { load() }, [])
  if (!items) return <Spinner label="جارٍ تحميل الإشعارات" />
  const unread = items.filter(n => !n.read).length
  return (
    <div>
      <PageHeader eyebrow="النشاط" title="الإشعارات" description={unread ? `لديك ${unread} إشعارات غير مقروءة` : 'اطّلعت على كل جديد.'}
        action={<Button variant="outline" onClick={async () => { await api.markAllRead(); push('تم تحديد الكل كمقروء.'); load() }} disabled={!unread}><CheckCheck className="h-4 w-4" /> تحديد الكل كمقروء</Button>} />
      {items.length === 0 ? (
        <EmptyState icon={<Bell className="h-6 w-6" />} title="لا توجد إشعارات" description="ستظهر هنا المتابعات والتعليقات والإعجابات والرسائل." />
      ) : (
        <div className="space-y-2">
          {items.map(n => (
            <Card key={n.id} className={n.read ? 'p-4' : 'border-primary/40 bg-primary/5 p-4'}>
              <div className="flex items-start gap-3">
                <Bell className="mt-0.5 h-4 w-4 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{n.title}</p>
                  {n.body && <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>}
                  <p className="mt-1 text-[10px] text-muted-foreground">{timeAgo(n.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {!n.read && <Badge variant="accent">جديد</Badge>}
                  {n.link && <Link to={n.link} className="text-xs text-primary hover:underline" onClick={async () => { await api.markRead(n.id); load() }}>فتح</Link>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
