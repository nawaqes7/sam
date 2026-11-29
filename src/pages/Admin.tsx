import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Shield, Users } from 'lucide-react'
import { Badge, Button, Card, PageHeader, Select, Spinner, Tabs, useToast } from '@/components/ui'
import { api } from '@/lib/api'
import type { Feedback as FB, Profile, ResearchPaper } from '@/lib/types'
import { formatDate, formatNumber } from '@/lib/slug'

export default function Admin() {
  const { push } = useToast()
  const [tab, setTab] = useState<'overview' | 'users' | 'research' | 'feedback'>('overview')
  const [stats, setStats] = useState<any>(null)
  const [users, setUsers] = useState<Profile[]>([])
  const [papers, setPapers] = useState<ResearchPaper[]>([])
  const [feedback, setFeedback] = useState<FB[]>([])

  async function load() {
    setStats(await api.adminStats())
    setUsers(await api.listProfiles())
    setPapers(await api.listResearch())
    setFeedback(await api.listFeedback())
  }
  useEffect(() => { load().catch(() => setStats({})) }, [])
  if (!stats) return <Spinner label="جارٍ تحميل بيانات الإدارة" />

  return (
    <div>
      <PageHeader eyebrow="الإدارة" title="الإدارة" description="الإشراف على المحتوى ومتابعة حالة المنصة. لا تظهر هذه الصفحة إلا لحسابات المشرفين." />
      <Tabs active={tab} onChange={id => setTab(id as any)} tabs={[
        { id: 'overview', label: 'نظرة عامة' }, { id: 'users', label: 'المستخدمون', count: users.length },
        { id: 'research', label: 'الأبحاث', count: papers.filter(p => p.status === 'pending').length },
        { id: 'feedback', label: 'الآراء والملاحظات', count: feedback.length },
      ]} />

      {tab === 'overview' && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(stats).map(([k, v]) => (
            <Card key={k} className="p-5">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{({ totalUsers: 'إجمالي المستخدمين', totalResearch: 'إجمالي الأبحاث', pendingResearch: 'الأبحاث قيد المراجعة', totalFeedback: 'إجمالي الملاحظات' } as Record<string, string>)[k] || k.replace(/([A-Z])/g, ' $1')}</p>
              <p className="mt-1 font-serif text-3xl">{typeof v === 'number' ? formatNumber(v) : String(v)}</p>
            </Card>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="mt-6 space-y-2">
          {users.map(u => (
            <Card key={u.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <Link to={`/reader/${u.id}`} className="text-sm font-medium hover:text-primary">{u.display_name}</Link>
                <p className="text-[11px] text-muted-foreground">@{u.username} · انضمّ في {formatDate(u.created_at)}</p>
              </div>
              <Badge variant={u.role === 'admin' ? 'accent' : 'outline'}>{({ user: 'مستخدم', moderator: 'مشرف مساعد', admin: 'مشرف' } as Record<string, string>)[u.role] || u.role}</Badge>
              <Select value={u.role} className="w-40" onChange={async e => {
                try { await api.adminSetRole(u.id, e.target.value as any); push('تم تحديث الدور.'); load() } catch (er: any) { push(er.message, 'error') }
              }}>
                <option value="user">مستخدم</option><option value="moderator">مشرف مساعد</option><option value="admin">مشرف</option>
              </Select>
            </Card>
          ))}
        </div>
      )}

      {tab === 'research' && (
        <div className="mt-6 space-y-2">
          {papers.map(p => (
            <Card key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{p.title}</p>
                <p className="text-[11px] text-muted-foreground">{p.authors} · {p.topic} · {formatDate(p.created_at)}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.abstract}</p>
              </div>
              <Badge variant={p.status === 'approved' ? 'success' : 'outline'}>{({ approved: 'مقبول', pending: 'قيد المراجعة', rejected: 'مرفوض' } as Record<string, string>)[p.status] || p.status}</Badge>
              {p.status === 'pending' && <Button size="sm" onClick={async () => { await api.adminApproveResearch(p.id); push('تمت الموافقة.'); load() }}><Check className="h-3.5 w-3.5" /> موافقة</Button>}
            </Card>
          ))}
        </div>
      )}

      {tab === 'feedback' && (
        <div className="mt-6 space-y-2">
          {feedback.length === 0 && <Card className="p-6 text-sm text-muted-foreground">لم تُرسل أي ملاحظات بعد.</Card>}
          {feedback.map(f => (
            <Card key={f.id} className="p-4">
              <p className="text-sm font-medium">{f.subject}</p>
              <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{f.message}</p>
              <p className="mt-2 text-[11px] text-muted-foreground">{f.email || 'لا يوجد بريد إلكتروني'} · {formatDate(f.created_at)}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
