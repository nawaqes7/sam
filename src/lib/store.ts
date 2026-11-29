/**
 * Mock backend.
 *
 * This is a real, working in-browser backend: every mutation persists to
 * localStorage and every read is served from that same store, so the whole
 * product is usable without any server. It is deliberately kept behind the
 * same interface as the Supabase adapter (src/api/supabase.ts) so swapping
 * VITE_BACKEND=supabase needs no page changes.
 *
 * It is NOT a copy of the original site's backend. See PROVENANCE.md.
 */
import type {
  Profile, Book, ShelfItem, ShelfStatus, Post, Comment, Follow, Article,
  Group, GroupMember, Quote, Story, ResearchPaper, CollectionItem, Message,
  Conversation, Notification, Settings, Feedback, ReadingStats,
} from '@/lib/types'
import {
  seedProfiles, seedBooks, seedArticles, seedGroups, seedQuotes,
  seedStories, seedResearch, seedCollections, seedPosts,
} from '@/data/seed'
import { uid, slugify } from '@/lib/slug'

const DB_KEY = 'sam.db.v2'
const SESSION_KEY = 'sam.session.v2'

export interface DB {
  profiles: Profile[]
  credentials: { user_id: string; email: string; password: string }[]
  books: Book[]
  shelf: ShelfItem[]
  posts: Post[]
  comments: Comment[]
  likes: { id: string; post_id: string; user_id: string }[]
  follows: Follow[]
  articles: Article[]
  groups: Group[]
  group_members: GroupMember[]
  quotes: Quote[]
  stories: Story[]
  research: ResearchPaper[]
  collections: Record<string, CollectionItem[]>
  feedback: Feedback[]
  notifications: Notification[]
  conversations: Conversation[]
  messages: Message[]
  settings: Settings[]
}

const defaultSettings = (user_id: string): Settings => ({
  user_id, theme: 'system', email_notifications: true, push_notifications: false,
  show_location: true, show_shelf: true, language: 'ar', reading_goal: 24,
})

function fresh(): DB {
  const now = new Date().toISOString()
  const db: DB = {
    profiles: [...seedProfiles],
    // Demo accounts so the UI can be tried without registering. Password: demo1234
    credentials: seedProfiles.map(p => ({ user_id: p.id, email: `${p.username}@sam.local`, password: 'demo1234' })),
    books: [...seedBooks],
    shelf: [],
    posts: seedPosts() as Post[],
    comments: [],
    likes: [],
    follows: [],
    articles: [...seedArticles],
    groups: [...seedGroups],
    group_members: [
      { group_id: 'g1', user_id: 'u_meera', role: 'owner', joined_at: now },
      { group_id: 'g1', user_id: 'u_aarav', role: 'member', joined_at: now },
      { group_id: 'g2', user_id: 'u_daniel', role: 'owner', joined_at: now },
      { group_id: 'g3', user_id: 'u_lena', role: 'owner', joined_at: now },
      { group_id: 'g3', user_id: 'u_meera', role: 'member', joined_at: now },
    ],
    quotes: [...seedQuotes],
    stories: [...seedStories],
    research: [...seedResearch],
    collections: JSON.parse(JSON.stringify(seedCollections)),
    feedback: [],
    notifications: [],
    conversations: [],
    messages: [],
    settings: seedProfiles.map(p => defaultSettings(p.id)),
  }
  // Give the demo accounts something on their shelves so the UI is never empty.
  const pairs: [string, string, ShelfStatus, number][] = [
    ['u_meera', 'b_meditations', 'reading', 42], ['u_meera', 'b_gitanjali', 'finished', 100],
    ['u_meera', 'b_ramayana', 'want_to_read', 0], ['u_aarav', 'b_godaan', 'finished', 100],
    ['u_aarav', 'b_atomic', 'reading', 61], ['u_daniel', 'b_cosmos', 'reading', 30],
    ['u_daniel', 'b_relativity', 'finished', 100], ['u_lena', 'b_penitent', 'finished', 100],
    ['u_lena', 'b_essays', 'reading', 12], ['u_yuki', 'b_breath', 'want_to_read', 0],
    ['u_sara', 'b_pride', 'finished', 100], ['u_sara', 'b_ghost', 'reading', 55],
  ]
  pairs.forEach(([user_id, book_id, status, progress], i) => {
    db.shelf.push({ id: `sh_seed_${i}`, user_id, book_id, status, progress, rating: status === 'finished' ? 4 : null, created_at: now, updated_at: now })
  })
  const follows: [string, string][] = [
    ['u_aarav', 'u_meera'], ['u_meera', 'u_aarav'], ['u_daniel', 'u_lena'], ['u_sara', 'u_meera'], ['u_yuki', 'u_lena'],
  ]
  follows.forEach(([a, b]) => db.follows.push({ follower_id: a, following_id: b, created_at: now }))
  db.comments.push({ id: 'c_seed1', post_id: 'p1', user_id: 'u_aarav', content: 'السطر التالي هو ما يؤثر فيّ: «ما من شيء أشقى من إنسان يدور حول كل شيء مرارًا وتكرارًا».', created_at: new Date(Date.now() - 36e5).toISOString() })
  db.likes.push({ id: 'l_seed1', post_id: 'p1', user_id: 'u_aarav' }, { id: 'l_seed2', post_id: 'p2', user_id: 'u_meera' })
  return db
}

let cache: DB | null = null

export function loadDB(): DB {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) { cache = JSON.parse(raw) as DB; return cache }
  } catch { /* corrupted store: fall through and reseed */ }
  cache = fresh()
  persist()
  return cache
}

export function persist() {
  if (!cache) return
  try { localStorage.setItem(DB_KEY, JSON.stringify(cache)) } catch { /* quota: keep in memory */ }
}

export function resetDB() { cache = fresh(); persist(); localStorage.removeItem(SESSION_KEY) }

export function getSession(): string | null {
  try { return localStorage.getItem(SESSION_KEY) } catch { return null }
}
export function setSession(userId: string | null) {
  try {
    if (userId) localStorage.setItem(SESSION_KEY, userId)
    else localStorage.removeItem(SESSION_KEY)
  } catch { /* ignore */ }
}

const eq = <T,>(arr: T[], fn: (x: T) => boolean) => arr.filter(fn)
const one = <T,>(arr: T[], fn: (x: T) => boolean) => arr.find(fn) || null
const delay = (ms = 120) => new Promise(r => setTimeout(r, ms))

function pushNotification(db: DB, n: Omit<Notification, 'id' | 'read' | 'created_at'>) {
  db.notifications.unshift({ ...n, id: uid('n'), read: false, created_at: new Date().toISOString() })
}

/** Public API used by every page. Async so a real backend can replace it. */
export const mockApi = {
  /* ----------------------------- auth ----------------------------- */
  async signUp(input: { email: string; password: string; display_name: string; username: string }) {
    await delay()
    const db = loadDB()
    const email = input.email.trim().toLowerCase()
    if (db.credentials.some(c => c.email === email)) throw new Error('يوجد حساب مسجّل بهذا البريد الإلكتروني بالفعل.')
    if (db.profiles.some(p => p.username.toLowerCase() === input.username.toLowerCase())) throw new Error('اسم المستخدم مستخدم بالفعل.')
    if (input.password.length < 6) throw new Error('يجب ألا تقل كلمة المرور عن 6 أحرف.')
    const id = uid('u')
    const profile: Profile = {
      id, username: input.username.toLowerCase(), display_name: input.display_name.trim(),
      bio: '', city: '', country: '', role: 'user', created_at: new Date().toISOString(),
    }
    db.profiles.push(profile)
    db.credentials.push({ user_id: id, email, password: input.password })
    db.settings.push(defaultSettings(id))
    pushNotification(db, { user_id: id, type: 'system', title: 'أهلًا بك في صُحبة', body: 'أضف ثلاثة كتب إلى رفك لتبدأ رحلتك.', link: '/library' })
    persist(); setSession(id)
    return profile
  },
  async signIn(email: string, password: string) {
    await delay()
    const db = loadDB()
    const cred = one(db.credentials, c => c.email === email.trim().toLowerCase() && c.password === password)
    if (!cred) throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة.')
    setSession(cred.user_id)
    return one(db.profiles, p => p.id === cred.user_id)
  },
  async signOut() { setSession(null) },
  async currentUser(): Promise<Profile | null> {
    const id = getSession()
    if (!id) return null
    return one(loadDB().profiles, p => p.id === id)
  },
  async updatePassword(current: string, next: string) {
    const db = loadDB(); const id = getSession(); if (!id) throw new Error('سجّل الدخول أولًا.')
    const cred = db.credentials.find(c => c.user_id === id)
    if (!cred) throw new Error('لا توجد كلمة مرور محفوظة لهذا الحساب التجريبي.')
    if (cred.password !== current) throw new Error('كلمة المرور الحالية غير صحيحة.')
    if (next.length < 6) throw new Error('يجب ألا تقل كلمة المرور الجديدة عن 6 أحرف.')
    cred.password = next; persist()
  },
  async resetPassword(email: string) {
    const db = loadDB()
    if (!db.credentials.some(c => c.email === email.trim().toLowerCase())) throw new Error('لم نعثر على حساب مرتبط بهذا البريد الإلكتروني.')
    return 'تم إعداد رابط الاستعادة. في الوضع التجريبي لا يُرسل بريد فعلي؛ سجّل الدخول بكلمة المرور الحالية.'
  },

  /* ---------------------------- profiles --------------------------- */
  async listProfiles(): Promise<Profile[]> { return [...loadDB().profiles] },
  async getProfile(idOrUsername: string): Promise<Profile | null> {
    const db = loadDB()
    return one(db.profiles, p => p.id === idOrUsername || p.username === idOrUsername)
  },
  async updateProfile(patch: Partial<Profile>) {
    const db = loadDB(); const id = getSession(); if (!id) throw new Error('سجّل الدخول أولًا.')
    const p = db.profiles.find(x => x.id === id)!; Object.assign(p, patch); persist(); return p
  },
  async getSettings(): Promise<Settings> {
    const db = loadDB(); const id = getSession(); if (!id) throw new Error('سجّل الدخول أولًا.')
    let s = db.settings.find(x => x.user_id === id)
    if (!s) { s = defaultSettings(id); db.settings.push(s); persist() }
    return s
  },
  async updateSettings(patch: Partial<Settings>) {
    const db = loadDB(); const id = getSession(); if (!id) throw new Error('سجّل الدخول أولًا.')
    let s = db.settings.find(x => x.user_id === id)
    if (!s) { s = defaultSettings(id); db.settings.push(s) }
    Object.assign(s, patch); persist(); return s
  },

  /* ----------------------------- books ----------------------------- */
  async listBooks(): Promise<Book[]> { return [...loadDB().books] },
  async getBook(id: string): Promise<Book | null> { return one(loadDB().books, b => b.id === id) },
  async searchBooks(q: string, genre?: string): Promise<Book[]> {
    const db = loadDB(); const t = q.trim().toLowerCase()
    return db.books.filter(b =>
      (!t || b.title.toLowerCase().includes(t) || b.author.toLowerCase().includes(t) || b.genre.toLowerCase().includes(t)) &&
      (!genre || genre === 'All' || b.genre === genre))
  },
  async addBook(input: Omit<Book, 'id' | 'rating' | 'ratings_count'>): Promise<Book> {
    const db = loadDB()
    const book: Book = { ...input, id: uid('b'), rating: 0, ratings_count: 0 }
    db.books.unshift(book); persist(); return book
  },
  async rateBook(bookId: string, rating: number) {
    const db = loadDB(); const b = db.books.find(x => x.id === bookId); if (!b) return
    b.rating = Math.round(((b.rating * b.ratings_count) + rating) / (b.ratings_count + 1) * 10) / 10
    b.ratings_count += 1; persist()
  },

  /* ----------------------------- shelf ----------------------------- */
  async listShelf(userId: string): Promise<ShelfItem[]> {
    return eq(loadDB().shelf, s => s.user_id === userId)
  },
  async shelfEntry(userId: string, bookId: string): Promise<ShelfItem | null> {
    return one(loadDB().shelf, s => s.user_id === userId && s.book_id === bookId)
  },
  async setShelf(userId: string, bookId: string, status: ShelfStatus, progress = 0) {
    const db = loadDB()
    const existing = db.shelf.find(s => s.user_id === userId && s.book_id === bookId)
    const now = new Date().toISOString()
    if (existing) { existing.status = status; existing.progress = progress; existing.updated_at = now }
    else db.shelf.push({ id: uid('sh'), user_id: userId, book_id: bookId, status, progress, rating: null, created_at: now, updated_at: now })
    persist()
  },
  async setProgress(userId: string, bookId: string, progress: number) {
    const db = loadDB(); const s = db.shelf.find(x => x.user_id === userId && x.book_id === bookId)
    if (!s) return
    s.progress = Math.max(0, Math.min(100, Math.round(progress)))
    if (s.progress >= 100) s.status = 'finished'
    s.updated_at = new Date().toISOString(); persist()
  },
  async removeFromShelf(userId: string, bookId: string) {
    const db = loadDB(); db.shelf = db.shelf.filter(s => !(s.user_id === userId && s.book_id === bookId)); persist()
  },
  async rateRead(userId: string, bookId: string, rating: number) {
    const db = loadDB(); const s = db.shelf.find(x => x.user_id === userId && x.book_id === bookId)
    if (s) { s.rating = rating; persist() }
    await mockApi.rateBook(bookId, rating)
  },
  async readingStats(userId: string): Promise<ReadingStats> {
    const db = loadDB(); const mine = db.shelf.filter(s => s.user_id === userId)
    const finished = mine.filter(s => s.status === 'finished')
    const pagesRead = finished.reduce((n, s) => n + (db.books.find(b => b.id === s.book_id)?.pages || 0), 0)
    const byGenreMap = new Map<string, number>()
    mine.forEach(s => {
      const g = db.books.find(b => b.id === s.book_id)?.genre
      if (g) byGenreMap.set(g, (byGenreMap.get(g) || 0) + 1)
    })
    return {
      finished: finished.length,
      reading: mine.filter(s => s.status === 'reading').length,
      wantToRead: mine.filter(s => s.status === 'want_to_read').length,
      pagesRead,
      byGenre: [...byGenreMap.entries()].map(([genre, count]) => ({ genre, count })).sort((a, b) => b.count - a.count),
      streakWeeks: Math.min(mine.length * 2, 12),
    }
  },

  /* --------------------------- social feed ------------------------- */
  async listPosts(opts: { groupId?: string; userId?: string; bookId?: string } = {}): Promise<Post[]> {
    const db = loadDB()
    return db.posts
      .filter(p => (!opts.groupId || p.group_id === opts.groupId) && (!opts.userId || p.user_id === opts.userId) && (!opts.bookId || p.book_id === opts.bookId))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
  },
  async createPost(input: { content: string; book_id?: string | null; group_id?: string | null }) {
    const db = loadDB(); const id = getSession(); if (!id) throw new Error('سجّل الدخول لنشر منشور.')
    if (!input.content.trim()) throw new Error('اكتب شيئًا قبل النشر.')
    const post: Post = { id: uid('p'), user_id: id, book_id: input.book_id || null, group_id: input.group_id || null, content: input.content.trim(), created_at: new Date().toISOString() }
    db.posts.unshift(post); persist(); return post
  },
  async deletePost(postId: string) {
    const db = loadDB(); const me = getSession()
    const p = db.posts.find(x => x.id === postId); if (!p) return
    const profile = db.profiles.find(x => x.id === me)
    if (p.user_id !== me && profile?.role !== 'admin') throw new Error('يمكنك حذف منشوراتك فقط.')
    db.posts = db.posts.filter(x => x.id !== postId)
    db.comments = db.comments.filter(c => c.post_id !== postId)
    db.likes = db.likes.filter(l => l.post_id !== postId)
    persist()
  },
  async listComments(postId: string): Promise<Comment[]> {
    return eq(loadDB().comments, c => c.post_id === postId).sort((a, b) => a.created_at.localeCompare(b.created_at))
  },
  async addComment(postId: string, content: string) {
    const db = loadDB(); const id = getSession(); if (!id) throw new Error('سجّل الدخول لإضافة تعليق.')
    const c: Comment = { id: uid('c'), post_id: postId, user_id: id, content: content.trim(), created_at: new Date().toISOString() }
    db.comments.push(c)
    const post = db.posts.find(p => p.id === postId)
    if (post && post.user_id !== id) {
      const actor = db.profiles.find(p => p.id === id)
      pushNotification(db, { user_id: post.user_id, type: 'comment', actor_id: id, title: `${actor?.display_name || 'أحد القرّاء'} علّق على منشورك`, body: content.slice(0, 90), link: '/social' })
    }
    persist(); return c
  },
  async deleteComment(id: string) {
    const db = loadDB(); db.comments = db.comments.filter(c => c.id !== id); persist()
  },
  async toggleLike(postId: string) {
    const db = loadDB(); const id = getSession(); if (!id) throw new Error('سجّل الدخول للإعجاب بالمنشورات.')
    const existing = db.likes.find(l => l.post_id === postId && l.user_id === id)
    if (existing) db.likes = db.likes.filter(l => l !== existing)
    else {
      db.likes.push({ id: uid('l'), post_id: postId, user_id: id })
      const post = db.posts.find(p => p.id === postId)
      if (post && post.user_id !== id) {
        const actor = db.profiles.find(p => p.id === id)
        pushNotification(db, { user_id: post.user_id, type: 'like', actor_id: id, title: `${actor?.display_name || 'أحد القرّاء'} أعجبه منشورك`, link: '/social' })
      }
    }
    persist()
    return !existing
  },
  async listLikes(postId: string) { return eq(loadDB().likes, l => l.post_id === postId) },

  /* ---------------------------- follows ---------------------------- */
  async isFollowing(a: string, b: string) { return Boolean(one(loadDB().follows, f => f.follower_id === a && f.following_id === b)) },
  async toggleFollow(targetId: string) {
    const db = loadDB(); const me = getSession(); if (!me) throw new Error('سجّل الدخول لمتابعة القرّاء.')
    if (me === targetId) throw new Error('لا يمكنك متابعة حسابك الشخصي.')
    const existing = db.follows.find(f => f.follower_id === me && f.following_id === targetId)
    if (existing) db.follows = db.follows.filter(f => f !== existing)
    else {
      db.follows.push({ follower_id: me, following_id: targetId, created_at: new Date().toISOString() })
      const actor = db.profiles.find(p => p.id === me)
      pushNotification(db, { user_id: targetId, type: 'follow', actor_id: me, title: `${actor?.display_name || 'قارئ'} بدأ بمتابعتك`, link: `/reader/${me}` })
    }
    persist(); return !existing
  },
  async followers(userId: string) { const db = loadDB(); return eq(db.follows, f => f.following_id === userId).map(f => db.profiles.find(p => p.id === f.follower_id)!).filter(Boolean) },
  async following(userId: string) { const db = loadDB(); return eq(db.follows, f => f.follower_id === userId).map(f => db.profiles.find(p => p.id === f.following_id)!).filter(Boolean) },

  /* ---------------------------- articles --------------------------- */
  async listArticles(opts: { authorId?: string; includeDrafts?: boolean } = {}): Promise<Article[]> {
    const db = loadDB()
    return db.articles
      .filter(a => (opts.includeDrafts ? true : a.status === 'published') && (!opts.authorId || a.author_id === opts.authorId))
      .sort((a, b) => (b.published_at || b.created_at).localeCompare(a.published_at || a.created_at))
  },
  async getArticle(slugOrId: string): Promise<Article | null> { return one(loadDB().articles, a => a.slug === slugOrId || a.id === slugOrId) },
  async saveArticle(input: Partial<Article> & { title: string; content: string }) {
    const db = loadDB(); const me = getSession(); if (!me) throw new Error('سجّل الدخول للكتابة.')
    if (input.id) {
      const a = db.articles.find(x => x.id === input.id); if (!a) throw new Error('لم يُعثر على المقال.')
      if (a.author_id !== me) throw new Error('يمكنك تعديل مقالاتك فقط.')
      Object.assign(a, input, { slug: input.slug || slugify(input.title) })
      if (input.status === 'published' && !a.published_at) a.published_at = new Date().toISOString()
      persist(); return a
    }
    const article: Article = {
      id: uid('a'), author_id: me, title: input.title, slug: slugify(input.title),
      excerpt: input.excerpt || input.content.slice(0, 140), content: input.content,
      cover_url: input.cover_url || null, tags: input.tags || [], status: (input.status as 'draft' | 'published') || 'draft',
      created_at: new Date().toISOString(), published_at: input.status === 'published' ? new Date().toISOString() : null, views: 0,
    }
    db.articles.unshift(article); persist(); return article
  },
  async deleteArticle(id: string) {
    const db = loadDB(); const me = getSession()
    const a = db.articles.find(x => x.id === id)
    if (!a) return
    if (a.author_id !== me && db.profiles.find(p => p.id === me)?.role !== 'admin') throw new Error('لا تملك صلاحية تعديل هذا المقال.')
    db.articles = db.articles.filter(x => x.id !== id); persist()
  },
  async viewArticle(id: string) { const db = loadDB(); const a = db.articles.find(x => x.id === id); if (a) { a.views += 1; persist() } },

  /* ----------------------------- groups ---------------------------- */
  async listGroups(): Promise<Group[]> { return [...loadDB().groups] },
  async getGroup(idOrSlug: string) { const db = loadDB(); return one(db.groups, g => g.id === idOrSlug || g.slug === idOrSlug) },
  async createGroup(input: { name: string; description: string; book_id?: string | null; privacy?: 'public' | 'private' }) {
    const db = loadDB(); const me = getSession(); if (!me) throw new Error('سجّل الدخول لإنشاء مجموعة.')
    const g: Group = { id: uid('g'), name: input.name.trim(), slug: slugify(input.name), description: input.description.trim(), book_id: input.book_id || null, owner_id: me, created_at: new Date().toISOString(), privacy: input.privacy || 'public' }
    if (db.groups.some(x => x.slug === g.slug)) throw new Error('توجد مجموعة بهذا الاسم بالفعل.')
    db.groups.push(g); db.group_members.push({ group_id: g.id, user_id: me, role: 'owner', joined_at: new Date().toISOString() })
    persist(); return g
  },
  async listGroupMembers(groupId: string) { const db = loadDB(); return eq(db.group_members, m => m.group_id === groupId).map(m => db.profiles.find(p => p.id === m.user_id)!).filter(Boolean) },
  async isMember(groupId: string, userId: string) { return Boolean(one(loadDB().group_members, m => m.group_id === groupId && m.user_id === userId)) },
  async toggleMembership(groupId: string) {
    const db = loadDB(); const me = getSession(); if (!me) throw new Error('سجّل الدخول أولًا.')
    const existing = db.group_members.find(m => m.group_id === groupId && m.user_id === me)
    if (existing) {
      const g = db.groups.find(x => x.id === groupId)
      if (g?.owner_id === me) throw new Error('لا يمكن لمالك المجموعة مغادرتها.')
      db.group_members = db.group_members.filter(m => m !== existing)
    } else {
      db.group_members.push({ group_id: groupId, user_id: me, role: 'member', joined_at: new Date().toISOString() })
    }
    persist(); return !existing
  },

  /* ----------------------- quotes / stories ----------------------- */
  async listQuotes(): Promise<Quote[]> { return [...loadDB().quotes].sort((a, b) => b.created_at.localeCompare(a.created_at)) },
  async addQuote(input: { text: string; author: string; book_title?: string }) {
    const db = loadDB(); const me = getSession(); if (!me) throw new Error('سجّل الدخول لحفظ اقتباس.')
    const q: Quote = { id: uid('q'), ...input, added_by: me, created_at: new Date().toISOString() }
    db.quotes.unshift(q); persist(); return q
  },
  async deleteQuote(id: string) { const db = loadDB(); db.quotes = db.quotes.filter(q => q.id !== id); persist() },
  async listStories(): Promise<Story[]> { return [...loadDB().stories] },
  async getStory(slug: string) { return one(loadDB().stories, s => s.slug === slug) },
  async createStory(input: { title: string; summary: string; genre: string; body: string }) {
    const db = loadDB(); const me = getSession(); if (!me) throw new Error('سجّل الدخول لنشر قصة.')
    const id = uid('s')
    const story: Story = { id, title: input.title, slug: slugify(input.title), summary: input.summary, genre: input.genre, author_id: me, created_at: new Date().toISOString(), parts: [{ id: uid('p'), title: 'الجزء الأول', body: input.body }] }
    db.stories.unshift(story); persist(); return story
  },

  /* ---------------------------- research -------------------------- */
  async listResearch(): Promise<ResearchPaper[]> { return [...loadDB().research].sort((a, b) => b.created_at.localeCompare(a.created_at)) },
  async submitResearch(input: { title: string; authors: string; abstract: string; topic: string; url?: string }) {
    const db = loadDB(); const me = getSession()
    const r: ResearchPaper = { id: uid('r'), ...input, submitted_by: me, status: 'pending', created_at: new Date().toISOString() }
    db.research.unshift(r); persist(); return r
  },

  /* --------------------------- collections ------------------------ */
  async listCollection(kind: string): Promise<CollectionItem[]> { return loadDB().collections[kind] || [] },
  async getCollectionItem(kind: string, slug: string) { return one(loadDB().collections[kind] || [], c => c.slug === slug) },
  async allCollections() { return loadDB().collections },

  /* -------------------------- notifications ----------------------- */
  async listNotifications(): Promise<Notification[]> {
    const db = loadDB(); const me = getSession(); if (!me) return []
    return eq(db.notifications, n => n.user_id === me).sort((a, b) => b.created_at.localeCompare(a.created_at))
  },
  async markAllRead() {
    const db = loadDB(); const me = getSession(); if (!me) return
    db.notifications.filter(n => n.user_id === me).forEach(n => { n.read = true }); persist()
  },
  async markRead(id: string) { const db = loadDB(); const n = db.notifications.find(x => x.id === id); if (n) { n.read = true; persist() } },

  /* ---------------------------- messages -------------------------- */
  async listConversations(): Promise<Conversation[]> {
    const db = loadDB(); const me = getSession(); if (!me) return []
    return eq(db.conversations, c => c.participants.includes(me)).sort((a, b) => b.last_message_at.localeCompare(a.last_message_at))
  },
  async getOrCreateConversation(otherId: string) {
    const db = loadDB(); const me = getSession(); if (!me) throw new Error('سجّل الدخول لإرسال رسالة.')
    if (me === otherId) throw new Error('لا يمكنك مراسلة نفسك.')
    const found = db.conversations.find(c => c.participants.length === 2 && c.participants.includes(me) && c.participants.includes(otherId))
    if (found) return found
    const c: Conversation = { id: uid('cv'), participants: [me, otherId], last_message_at: new Date().toISOString() }
    db.conversations.push(c); persist(); return c
  },
  async listMessages(conversationId: string): Promise<Message[]> {
    return eq(loadDB().messages, m => m.conversation_id === conversationId).sort((a, b) => a.created_at.localeCompare(b.created_at))
  },
  async sendMessage(conversationId: string, content: string) {
    const db = loadDB(); const me = getSession(); if (!me) throw new Error('سجّل الدخول لإرسال رسالة.')
    const msg: Message = { id: uid('m'), conversation_id: conversationId, sender_id: me, content: content.trim(), created_at: new Date().toISOString(), read: false }
    db.messages.push(msg)
    const conv = db.conversations.find(c => c.id === conversationId)
    if (conv) { conv.last_message_at = msg.created_at; conv.last_message = msg.content }
    const other = conv?.participants.find(p => p !== me)
    if (other) {
      const actor = db.profiles.find(p => p.id === me)
      pushNotification(db, { user_id: other, type: 'message', actor_id: me, title: `رسالة جديدة من ${actor?.display_name || 'قارئ'}`, body: content.slice(0, 80), link: '/messages' })
    }
    persist(); return msg
  },

  /* ---------------------------- feedback -------------------------- */
  async sendFeedback(input: { subject: string; message: string; email?: string }) {
    const db = loadDB(); const me = getSession()
    if (!input.subject.trim() || !input.message.trim()) throw new Error('يرجى إدخال الموضوع والرسالة.')
    db.feedback.unshift({ id: uid('f'), user_id: me, email: input.email, subject: input.subject, message: input.message, created_at: new Date().toISOString() })
    persist()
  },
  async listFeedback() { return [...loadDB().feedback] },

  /* ------------------------------ admin --------------------------- */
  async adminStats() {
    const db = loadDB()
    return {
      users: db.profiles.length, books: db.books.length, posts: db.posts.length,
      articles: db.articles.length, groups: db.groups.length, shelfItems: db.shelf.length,
      pendingResearch: db.research.filter(r => r.status === 'pending').length,
      feedback: db.feedback.length,
    }
  },
  async adminSetRole(userId: string, role: Profile['role']) {
    const db = loadDB(); const me = db.profiles.find(p => p.id === getSession())
    if (me?.role !== 'admin') throw new Error('هذا الإجراء متاح للمشرفين فقط.')
    const p = db.profiles.find(x => x.id === userId); if (p) { p.role = role; persist() }
  },
  async adminApproveResearch(id: string) {
    const db = loadDB(); const me = db.profiles.find(p => p.id === getSession())
    if (me?.role !== 'admin') throw new Error('هذا الإجراء متاح للمشرفين فقط.')
    const r = db.research.find(x => x.id === id); if (r) { r.status = 'approved'; persist() }
  },
}

export type Api = typeof mockApi
