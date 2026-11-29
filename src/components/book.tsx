import { Link } from 'react-router-dom'
import { BookOpen, Bookmark, Check, Loader2, Plus } from 'lucide-react'
import { Badge, Button, Stars, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import type { Book, ShelfItem, ShelfStatus } from '@/lib/types'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/slug'
import { useState } from 'react'

const palettes = [
  ['#8c3b1f', '#e8c9a0'], ['#1f4f5a', '#cfe3d8'], ['#3b2f63', '#d8d0ea'],
  ['#6b4d1f', '#f0dfae'], ['#20402c', '#cde3cf'], ['#5a2a35', '#eccdd2'],
]
export function BookCover({ book, className, width = 120 }: { book: Pick<Book, 'title' | 'author'>; className?: string; width?: number }) {
  const seed = book.title.split('').reduce((n, c) => n + c.charCodeAt(0), 0)
  const [a, b] = palettes[seed % palettes.length]
  return (
    <div className={cn('relative flex shrink-0 flex-col justify-between overflow-hidden rounded-sm shadow-md', className)}
      style={{ width, aspectRatio: '2 / 3', background: `linear-gradient(155deg, ${a}, ${b})` }}>
      <div className="p-2">
        <p className="font-serif text-[11px] leading-tight text-white/95 line-clamp-4">{book.title}</p>
      </div>
      <div className="p-2">
        <span className="block h-[2px] w-6 bg-white/60" />
        <p className="mt-1 truncate text-[9px] uppercase tracking-wider text-white/80">{book.author}</p>
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[6px] bg-black/25" />
    </div>
  )
}

export function BookCard({ book }: { book: Book }) {
  return (
    <Link to={`/book/${book.id}`} className="group flex gap-3 rounded-lg p-2 transition-colors hover:bg-secondary/50">
      <BookCover book={book} width={72} />
      <div className="min-w-0 flex-1">
        <h3 className="font-serif text-[15px] leading-snug group-hover:text-primary line-clamp-2">{book.title}</h3>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{book.author}</p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <Stars value={book.rating} size={11} />
          <span className="text-[11px] text-muted-foreground">{formatNumber(Number(book.rating.toFixed(1)), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">{book.pages ? `${formatNumber(book.pages)} صفحة · ` : ''}{book.genre}</p>
      </div>
    </Link>
  )
}

const statusLabels: Record<ShelfStatus, string> = {
  want_to_read: 'أريد قراءته', reading: 'أقرأه الآن', finished: 'أتممته', dnf: 'أوقفته مؤقتًا',
}

export function ShelfButton({ book, initial, onChange, compact }: { book: Book; initial?: ShelfItem | null; onChange?: (s: ShelfStatus | null) => void; compact?: boolean }) {
  const { user } = useAuth()
  const { push } = useToast()
  const [item, setItem] = useState<ShelfItem | null>(initial ?? null)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)

  async function apply(status: ShelfStatus | null) {
    if (!user) { push('سجّل الدخول لتنظيم رفّ كتبك.', 'error'); return }
    setBusy(true)
    try {
      if (status === null) { await api.removeFromShelf(user.id, book.id); setItem(null); push('أُزيل من رفّك.') }
      else { await api.setShelf(user.id, book.id, status, status === 'finished' ? 100 : item?.progress || 0); setItem({ ...(item || { id: 'tmp', user_id: user.id, book_id: book.id, progress: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }), status } as ShelfItem); push(`تم تحديث حالة الكتاب إلى «${statusLabels[status]}».`) }
      onChange?.(status); setOpen(false)
    } catch (e: any) { push(e.message || 'تعذّر تحديث رفّك.', 'error') } finally { setBusy(false) }
  }

  if (item) {
    return (
      <div className="relative" dir="rtl">
        <Button variant="outline" size={compact ? 'sm' : 'md'} onClick={() => setOpen(o => !o)}>
          {item.status === 'finished' ? <Check className="h-4 w-4" /> : item.status === 'reading' ? <BookOpen className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          {statusLabels[item.status]}
        </Button>
        {open && (
          <div className="absolute start-0 z-20 mt-1 w-44 overflow-hidden rounded-md border border-border bg-card shadow-lg" dir="rtl">
            {(Object.keys(statusLabels) as ShelfStatus[]).map(s => (
              <button key={s} onClick={() => apply(s)} className="block w-full px-3 py-2 text-start text-sm hover:bg-secondary">{statusLabels[s]}</button>
            ))}
            <button onClick={() => apply(null)} className="block w-full border-t border-border px-3 py-2 text-start text-sm text-destructive hover:bg-secondary">إزالة</button>
          </div>
        )}
      </div>
    )
  }
  return (
    <Button onClick={() => apply('want_to_read')} loading={busy} size={compact ? 'sm' : 'md'}>
      <Plus className="h-4 w-4" /> أضف إلى رفّي
    </Button>
  )
}
