import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, BookOpen, Compass, MessageSquare, Moon, Search, Sun, User, Users, Menu, X, LogOut, LayoutDashboard, PenLine, Shield } from 'lucide-react'
import { Avatar, Button, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/slug'

const nav = [
  { to: '/library', label: 'المكتبة', icon: BookOpen },
  { to: '/social', label: 'المجتمع', icon: Users },
  { to: '/articles', label: 'الكتابة', icon: PenLine },
  { to: '/discovery', label: 'استكشف', icon: Compass },
]

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try { localStorage.setItem('sam-theme', dark ? 'dark' : 'light') } catch { /* ignore */ }
  }, [dark])
  return (
    <Button variant="ghost" size="icon" onClick={() => setDark(d => !d)} aria-label={dark ? 'التبديل إلى المظهر الفاتح' : 'التبديل إلى المظهر الداكن'}>
      {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </Button>
  )
}

export function Header() {
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [q, setQ] = useState('')
  const [unread, setUnread] = useState(0)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => { setOpen(false); setMenu(false) }, [location.pathname])
  useEffect(() => {
    if (!user) { setUnread(0); return }
    api.listNotifications().then(ns => setUnread(ns.filter(n => !n.read).length)).catch(() => {})
  }, [user, location.pathname])

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4">
        <Link to="/" className="me-1 flex items-center gap-2" aria-label="الصفحة الرئيسية لصُحبة">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="hidden font-serif text-lg font-semibold sm:block">صُحبة</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map(n => (
            <NavLink key={n.to} to={n.to}
              className={({ isActive }) => cn('rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground')}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <form className="hidden w-56 items-center lg:flex" onSubmit={e => { e.preventDefault(); navigate(`/library?q=${encodeURIComponent(q)}`) }} role="search">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input dir="auto" value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن كتاب أو مؤلف"
              aria-label="بحث"
              className="h-9 w-full rounded-md border border-input bg-card py-2 pe-2 ps-8 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
        </form>

        <div className="flex items-center gap-0.5">
          <ThemeToggle />
          {user ? (
            <>
              <Link to="/notifications" className="relative" aria-label="الإشعارات">
                <Button variant="ghost" size="icon"><Bell className="h-[18px] w-[18px]" /></Button>
                {unread > 0 && <span className="absolute start-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{unread > 9 ? `${formatNumber(9)}+` : formatNumber(unread)}</span>}
              </Link>
              <Link to="/messages" className="hidden sm:block" aria-label="الرسائل"><Button variant="ghost" size="icon"><MessageSquare className="h-[18px] w-[18px]" /></Button></Link>
              <div className="relative">
          <button onClick={() => setMenu(m => !m)} className="ms-1 rounded-full ring-offset-background focus-visible:ring-2 focus-visible:ring-ring" aria-haspopup="menu" aria-expanded={menu}>
                  <Avatar name={user.display_name} src={user.avatar_url} size={34} />
                </button>
                {menu && (
                  <div className="absolute end-0 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-card py-1 shadow-xl" role="menu">
                    <div className="border-b border-border px-3 py-2">
                      <p className="truncate text-sm font-medium">{user.display_name}</p>
                      <p className="truncate text-xs text-muted-foreground">@{user.username}</p>
                    </div>
                    {[
                      { to: `/reader/${user.id}`, label: 'ملفي الشخصي', icon: User },
                      { to: '/dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
                      { to: '/bookshelf', label: 'رف الكتب', icon: BookOpen },
                      { to: '/articles/my', label: 'كتاباتي', icon: PenLine },
                      { to: '/settings', label: 'الإعدادات', icon: User },
                    ].map(i => (
                      <Link key={i.to} to={i.to} className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-secondary" role="menuitem">
                        <i.icon className="h-4 w-4 text-muted-foreground" /> {i.label}
                      </Link>
                    ))}
                    {user.role === 'admin' && (
                      <Link to="/admin" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-secondary" role="menuitem"><Shield className="h-4 w-4 text-muted-foreground" /> الإدارة</Link>
                    )}
                    <button onClick={async () => { await signOut(); navigate('/') }} className="flex w-full items-center gap-2 border-t border-border px-3 py-2 text-start text-sm text-destructive hover:bg-secondary" role="menuitem">
                      <LogOut className="h-4 w-4" /> تسجيل الخروج
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link to="/signin"><Button variant="ghost" size="sm">تسجيل الدخول</Button></Link>
              <Link to="/signup"><Button size="sm">انضم إلينا</Button></Link>
            </div>
          )}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(o => !o)} aria-label="القائمة" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-4 py-2 md:hidden">
          <form onSubmit={e => { e.preventDefault(); navigate(`/library?q=${encodeURIComponent(q)}`) }} className="mb-2">
            <input dir="auto" value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في الكتب" aria-label="بحث في الكتب"
              className="h-9 w-full rounded-md border border-input bg-card px-2 text-sm" />
          </form>
          {[...nav, { to: '/groups', label: 'المجموعات', icon: Users }, { to: '/map', label: 'خريطة القرّاء', icon: Compass }, { to: '/quotes', label: 'الاقتباسات', icon: BookOpen }, { to: '/research-papers', label: 'الأبحاث', icon: BookOpen }].map(n => (
            <NavLink key={n.to} to={n.to} className="flex items-center gap-2 rounded-md px-2 py-2.5 text-sm hover:bg-secondary">
              <n.icon className="h-4 w-4" /> {n.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  )
}

export function Footer() {
  const cols = [
    { title: 'القراءة', links: [['المكتبة', '/library'], ['التصنيفات', '/genres'], ['المؤلفون', '/authors'], ['الاقتباسات', '/quotes'], ['القصص', '/stories']] },
    { title: 'المجتمع', links: [['المنشورات', '/social'], ['المجموعات', '/groups'], ['خريطة القرّاء', '/map'], ['الفعاليات', '/events'], ['إرشادات المجتمع', '/community-guidelines']] },
    { title: 'الكتابة', links: [['المقالات', '/articles'], ['اكتب مقالاً', '/articles/write'], ['الأبحاث', '/research-papers'], ['إرسال بحث', '/research-papers/submit']] },
    { title: 'عن المنصة', links: [['عن صُحبة', '/about'], ['مركز المساعدة', '/help-center'], ['أرسل ملاحظاتك', '/feedback'], ['الخصوصية', '/privacy'], ['سياسة ملفات الارتباط', '/cookie-policy']] },
  ]
  return (
    <footer className="mt-16 border-t border-border bg-secondary/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {cols.map(c => (
          <div key={c.title}>
            <h3 className="mb-3 font-serif text-sm font-semibold">{c.title}</h3>
            <ul className="space-y-1.5">
              {c.links.map(([label, to]) => (
                <li key={to}><Link to={to} className="text-sm text-muted-foreground hover:text-foreground">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border px-4 py-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-xs text-muted-foreground sm:flex-row">
          <p>صُحبة | SAHADHYAYI — منصة قراءة مجتمعية مستقلة ومفتوحة.</p>
          <p>المحتوى المعروض تجريبي لأغراض المعاينة.</p>
        </div>
      </div>
    </footer>
  )
}

export function Layout({ children }: { children?: React.ReactNode }) {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">تجاوز إلى المحتوى</a>
      <Header />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children}
      </main>
      <Footer />
    </div>
  )
}
