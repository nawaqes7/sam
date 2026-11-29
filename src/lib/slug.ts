export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFC').trim().replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 80).replace(/-+$/g, '')
export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
export const formatNumber = (value: number, options: Intl.NumberFormatOptions = {}) => value.toLocaleString('ar-u-nu-arab', options)
const formatArabicNumber = (value: number) => value.toLocaleString('ar-u-nu-arab', { useGrouping: false })
export const timeAgo = (iso: string) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'الآن'
  const m = Math.floor(s / 60)
  if (m < 60) return m === 1 ? 'منذ دقيقة' : m === 2 ? 'منذ دقيقتين' : `منذ ${formatArabicNumber(m)} ${m <= 10 ? 'دقائق' : 'دقيقة'}`
  const h = Math.floor(m / 60)
  if (h < 24) return h === 1 ? 'منذ ساعة' : h === 2 ? 'منذ ساعتين' : `منذ ${formatArabicNumber(h)} ${h <= 10 ? 'ساعات' : 'ساعة'}`
  const d = Math.floor(h / 24)
  if (d < 30) return d === 1 ? 'منذ يوم' : d === 2 ? 'منذ يومين' : `منذ ${formatArabicNumber(d)} ${d <= 10 ? 'أيام' : 'يومًا'}`
  const mo = Math.floor(d / 30)
  if (mo < 12) return mo === 1 ? 'منذ شهر' : mo === 2 ? 'منذ شهرين' : `منذ ${formatArabicNumber(mo)} ${mo <= 10 ? 'أشهر' : 'شهرًا'}`
  const y = Math.floor(mo / 12)
  return y === 1 ? 'منذ سنة' : y === 2 ? 'منذ سنتين' : `منذ ${formatArabicNumber(y)} ${y <= 10 ? 'سنوات' : 'سنة'}`
}
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('ar-u-nu-arab', { calendar: 'gregory', year: 'numeric', month: 'long', day: 'numeric' })
export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join('') || 'ص'
