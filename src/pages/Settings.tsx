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

  if (!user || !profile) return <Spinner label="Loading settings" />

  async function saveProfile() {
    setBusy(true)
    try { await api.updateProfile({ ...profile, lat: profile.lat === '' ? undefined : Number(profile.lat), lng: profile.lng === '' ? undefined : Number(profile.lng) }); await refresh(); push('Profile saved.') }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }
  async function saveSettings(patch: Partial<S>) {
    try { const next = await api.updateSettings(patch); setSettings(next); push('Preferences updated.') }
    catch (e: any) { push(e.message, 'error') }
  }
  async function changePassword() {
    setBusy(true)
    try { await api.updatePassword(pw.current, pw.next); setPw({ current: '', next: '' }); push('Password changed.') }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }

  return (
    <div>
      <PageHeader eyebrow="Account" title="Settings" description="Your profile, your preferences, your data." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-serif text-lg">Profile</h2>
          <Field label="Display name" htmlFor="dn"><Input id="dn" value={profile.display_name} onChange={e => setProfile({ ...profile, display_name: e.target.value })} /></Field>
          <Field label="Bio" htmlFor="bio"><Textarea id="bio" value={profile.bio} onChange={e => setProfile({ ...profile, bio: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="City" htmlFor="city"><Input id="city" value={profile.city} onChange={e => setProfile({ ...profile, city: e.target.value })} /></Field>
            <Field label="Country" htmlFor="country"><Input id="country" value={profile.country} onChange={e => setProfile({ ...profile, country: e.target.value })} /></Field>
          </div>
          <Field label="Website" htmlFor="web"><Input id="web" value={profile.website} onChange={e => setProfile({ ...profile, website: e.target.value })} placeholder="https://" /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Latitude" htmlFor="lat" hint="Used for the reader map."><Input id="lat" value={profile.lat} onChange={e => setProfile({ ...profile, lat: e.target.value })} /></Field>
            <Field label="Longitude" htmlFor="lng"><Input id="lng" value={profile.lng} onChange={e => setProfile({ ...profile, lng: e.target.value })} /></Field>
          </div>
          <Button onClick={saveProfile} loading={busy}>Save profile</Button>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-4 font-serif text-lg">Preferences</h2>
            {!settings ? <Spinner label="Loading" /> : (
              <>
                <Field label="Theme" htmlFor="th"><Select id="th" value={settings.theme} onChange={e => saveSettings({ theme: e.target.value as any })}><option value="system">Follow system</option><option value="light">Light</option><option value="dark">Dark</option></Select></Field>
                <Field label="Reading goal (books per year)" htmlFor="rg"><Input id="rg" type="number" min={1} value={settings.reading_goal} onChange={e => saveSettings({ reading_goal: Number(e.target.value) })} /></Field>
                <Field label="Language" htmlFor="lg"><Select id="lg" value={settings.language} onChange={e => saveSettings({ language: e.target.value })}><option value="en">English</option><option value="hi">हिन्दी</option><option value="ar">العربية</option></Select></Field>
                {[
                  ['show_location', 'Show my city on the reader map'],
                  ['show_shelf', 'Let others see my shelf'],
                  ['email_notifications', 'Email notifications'],
                  ['push_notifications', 'Browser notifications'],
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
            <h2 className="mb-4 font-serif text-lg">Password</h2>
            <Field label="Current password" htmlFor="cp"><Input id="cp" type="password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} /></Field>
            <Field label="New password" htmlFor="np"><Input id="np" type="password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} /></Field>
            <Button variant="outline" onClick={changePassword} loading={busy} disabled={!pw.current || pw.next.length < 6}>Change password</Button>
          </Card>

          <Card className="border-destructive/40 p-5">
            <h2 className="mb-2 font-serif text-lg">Data</h2>
            <p className="text-xs text-muted-foreground">Backend: <code>{backendMode}</code>{backendMode === 'mock' ? ' — everything is stored in this browser only.' : ' — stored in your Supabase project.'}</p>
            {backendMode === 'mock' && <Button variant="danger" size="sm" className="mt-3" onClick={() => { if (confirm('Reset all local data and sign out?')) resetDemoData() }}>Reset local data</Button>}
          </Card>
        </div>
      </div>
    </div>
  )
}
