import { useEffect, useState } from 'react'
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Textarea, useToast } from '@/components/ui'
import { api, backendMode } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Settings as S } from '@/lib/types'

export default function Settings() {
  const { user, refresh, resetDemoData } = useAuth()
  const { push } = useToast()
  const [profile, setProfile] = useState<any>(null)
  const [settings, setSettings] = useState<S | null>(null)
  const [pw, setPw] = useState({ current: '', next: '' })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!user) return
    setProfile({ display_name: user.display_name, bio: user.bio || '', city: user.city || '', country: user.country || '', website: user.website || '', lat: user.lat ?? '', lng: user.lng ?? '' })
    api.getSettings().then(setSettings).catch(() => {})
  }, [user?.id])

  if (!user || !profile) return <Spinner label="جارٍ تحميل الإعدادات" />

  async function saveProfile() {
    setBusy(true)
    try { await api.updateProfile({ ...profile, lat: profile.lat === '' ? undefined : Number(profile.lat), lng: profile.lng === '' ? undefined : Number(profile.lng) }); await refresh(); push('تم حفظ الملف الشخصي.') }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }
  async function saveSettings(patch: Partial<S>) {
    try { const next = await api.updateSettings(patch); setSettings(next); push('تم تحديث التفضيلات.') }
    catch (e: any) { push(e.message, 'error') }
  }
  async function changePassword() {
    setBusy(true)
    try { await api.updatePassword(pw.current, pw.next); setPw({ current: '', next: '' }); push('تم تغيير كلمة المرور.') }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }

  return (
    <div>
      <PageHeader eyebrow="الحساب" title="الإعدادات" description="ملفك الشخصي وتفضيلاتك وبياناتك." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-serif text-lg">الملف الشخصي</h2>
          <Field label="الاسم الظاهر" htmlFor="dn"><Input id="dn" value={profile.display_name} onChange={e => setProfile({ ...profile, display_name: e.target.value })} /></Field>
          <Field label="نبذة" htmlFor="bio"><Textarea id="bio" value={profile.bio} onChange={e => setProfile({ ...profile, bio: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="المدينة" htmlFor="city"><Input id="city" value={profile.city} onChange={e => setProfile({ ...profile, city: e.target.value })} /></Field>
            <Field label="الدولة" htmlFor="country"><Input id="country" value={profile.country} onChange={e => setProfile({ ...profile, country: e.target.value })} /></Field>
          </div>
          <Field label="الموقع الإلكتروني" htmlFor="web"><Input id="web" value={profile.website} onChange={e => setProfile({ ...profile, website: e.target.value })} placeholder="https://" /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="خط العرض" htmlFor="lat" hint="يُستخدم لعرضك على خريطة القرّاء."><Input id="lat" value={profile.lat} onChange={e => setProfile({ ...profile, lat: e.target.value })} /></Field>
            <Field label="خط الطول" htmlFor="lng"><Input id="lng" value={profile.lng} onChange={e => setProfile({ ...profile, lng: e.target.value })} /></Field>
          </div>
          <Button onClick={saveProfile} loading={busy}>حفظ الملف الشخصي</Button>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-4 font-serif text-lg">التفضيلات</h2>
            {!settings ? <Spinner label="جارٍ التحميل" /> : (
              <>
                <Field label="المظهر" htmlFor="th"><Select id="th" value={settings.theme} onChange={e => saveSettings({ theme: e.target.value as any })}><option value="system">اتباع إعداد النظام</option><option value="light">فاتح</option><option value="dark">داكن</option></Select></Field>
                <Field label="هدف القراءة (كتابًا في السنة)" htmlFor="rg"><Input id="rg" type="number" min={1} value={settings.reading_goal} onChange={e => saveSettings({ reading_goal: Number(e.target.value) })} /></Field>
                <Field label="اللغة" htmlFor="lg"><Select id="lg" value={settings.language} onChange={e => saveSettings({ language: e.target.value })}><option value="en">الإنجليزية</option><option value="hi">الهندية</option><option value="ar">العربية</option></Select></Field>
                {[
                  ['show_location', 'إظهار مدينتي على خريطة القرّاء'],
                  ['show_shelf', 'السماح للآخرين برؤية رفّي'],
                  ['email_notifications', 'إشعارات البريد الإلكتروني'],
                  ['push_notifications', 'إشعارات المتصفح'],
                ].map(([key, label]) => (
                  <label key={key} className="mb-2 flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={Boolean((settings as any)[key])} onChange={e => saveSettings({ [key]: e.target.checked } as any)} className="h-4 w-4 rounded border-border" />
                    {label}
                  </label>
                ))}
              </>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-serif text-lg">كلمة المرور</h2>
            <Field label="كلمة المرور الحالية" htmlFor="cp"><Input id="cp" type="password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} /></Field>
            <Field label="كلمة المرور الجديدة" htmlFor="np"><Input id="np" type="password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} /></Field>
            <Button variant="outline" onClick={changePassword} loading={busy} disabled={!pw.current || pw.next.length < 6}>تغيير كلمة المرور</Button>
          </Card>

          <Card className="border-destructive/40 p-5">
            <h2 className="mb-2 font-serif text-lg">البيانات</h2>
            <p className="text-xs text-muted-foreground">الخلفية: <code>{backendMode}</code>{backendMode === 'mock' ? ' — تُخزّن جميع البيانات في هذا المتصفح فقط.' : ' — تُخزّن في مشروع سوبابيس الخاص بك.'}</p>
            {backendMode === 'mock' && <Button variant="danger" size="sm" className="mt-3" onClick={() => { if (confirm('هل تريد إعادة تعيين جميع البيانات المحلية وتسجيل الخروج؟')) resetDemoData() }}>إعادة تعيين البيانات المحلية</Button>}
          </Card>
        </div>
      </div>
    </div>
  )
}
