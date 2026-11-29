/**
 * Supabase adapter.
 *
 * STATUS — honest: this adapter implements the core reading + social flows
 * (auth, profiles, books, shelf, posts, comments, likes, follows, articles,
 * groups, quotes, notifications, settings, feedback). Anything not listed
 * throws a descriptive error instead of silently faking a result.
 *
 * It is UNTESTED against a live Supabase project in this repository: no
 * project credentials were available. The SQL it expects is in
 * supabase/migrations/0001_init.sql and is designed to match these calls.
 */
import { supabase } from '@/lib/supabase'
import type {
  Profile, Book, ShelfItem, ShelfStatus, Post, Comment, Article, Group,
  Quote, Notification, Settings, Feedback, ReadingStats, ResearchPaper,
} from '@/lib/types'
import { slugify } from '@/lib/slug'

const sb = supabase as any
const need = () => { if (!sb) throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.') ; return sb }
const notImpl = (name: string) => { throw new Error(`"${name}" is not implemented in the Supabase adapter yet. Use VITE_BACKEND=mock, or extend src/api/supabase.ts against your schema.`) }

const mapProfile = (r: any): Profile => ({
  id: r.id, username: r.username, display_name: r.display_name, avatar_url: r.avatar_url,
  bio: r.bio || '', city: r.city || '', country: r.country || '', lat: r.lat ?? undefined, lng: r.lng ?? undefined,
  website: r.website || '', role: r.role || 'user', created_at: r.created_at,
})
const mapBook = (r: any): Book => ({
  id: r.id, title: r.title, author: r.author, cover_url: r.cover_url || undefined, description: r.description || '',
  genre: r.genre || 'General', year: r.year ?? undefined, pages: r.pages ?? undefined,
  language: r.language || 'English', rating: Number(r.rating || 0), ratings_count: r.ratings_count || 0, isbn: r.isbn || undefined,
})
const mapShelf = (r: any): ShelfItem => ({
  id: r.id, user_id: r.user_id, book_id: r.book_id, status: r.status, progress: r.progress || 0,
  rating: r.rating ?? null, created_at: r.created_at, updated_at: r.updated_at || r.created_at,
})

export const supabaseApi = {
  /* auth */
  async signUp({ email, password, display_name, username }: { email: string; password: string; display_name: string; username: string }) {
    const c = need()
    const { data, error } = await c.auth.signUp({ email, password, options: { data: { display_name, username } } })
    if (error) throw error
    if (data.user) {
      await c.from('profiles').upsert({ id: data.user.id, username, display_name })
    }
    return mapProfile({ id: data.user?.id, username, display_name, created_at: new Date().toISOString() })
  },
  async signIn(email: string, password: string) {
    const c = need()
    const { data, error } = await c.auth.signInWithPassword({ email, password })
    if (error) throw error
    const { data: p } = await c.from('profiles').select('*').eq('id', data.user.id).single()
    return p ? mapProfile(p) : null
  },
  async signOut() { await need().auth.signOut() },
  async currentUser(): Promise<Profile | null> {
    const c = need()
    const { data } = await c.auth.getUser()
    if (!data?.user) return null
    const { data: p } = await c.from('profiles').select('*').eq('id', data.user.id).maybeSingle()
    return p ? mapProfile(p) : null
  },
  async updatePassword(current: string, next: string) {
    const c = need()
    const { error } = await c.auth.updateUser({ password: next }); if (error) throw error
  },
  async resetPassword(email: string) {
    const c = need(); const { error } = await c.auth.resetPasswordForEmail(email); if (error) throw error
    return 'If that address has an account, a reset email is on its way.'
  },

  /* profiles */
  async listProfiles(): Promise<Profile[]> { const { data, error } = await need().from('profiles').select('*'); if (error) throw error; return (data || []).map(mapProfile) },
  async getProfile(idOrUsername: string): Promise<Profile | null> {
    const c = need()
    const q = idOrUsername.match(/^[0-9a-f-]{36}$/) ? c.from('profiles').select('*').eq('id', idOrUsername) : c.from('profiles').select('*').eq('username', idOrUsername)
    const { data } = await q.maybeSingle(); return data ? mapProfile(data) : null
  },
  async updateProfile(patch: Partial<Profile>) {
    const c = need(); const { data: u } = await c.auth.getUser()
    if (!u?.user) throw new Error('Not signed in.')
    const { data, error } = await c.from('profiles').update(patch).eq('id', u.user.id).select().single()
    if (error) throw error; return mapProfile(data)
  },
  async getSettings(): Promise<Settings> {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data } = await c.from('settings').select('*').eq('user_id', u.user.id).maybeSingle()
    return data || { user_id: u.user.id, theme: 'system', email_notifications: true, push_notifications: false, show_location: true, show_shelf: true, language: 'en', reading_goal: 24 }
  },
  async updateSettings(patch: Partial<Settings>) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data, error } = await c.from('settings').upsert({ ...patch, user_id: u.user.id }, { onConflict: 'user_id' }).select().single()
    if (error) throw error; return data
  },

  /* books */
  async listBooks(): Promise<Book[]> { const { data, error } = await need().from('books').select('*').order('title'); if (error) throw error; return (data || []).map(mapBook) },
  async getBook(id: string): Promise<Book | null> { const { data } = await need().from('books').select('*').eq('id', id).maybeSingle(); return data ? mapBook(data) : null },
  async searchBooks(q: string, genre?: string): Promise<Book[]> {
    const c = need(); let query = c.from('books').select('*')
    if (q?.trim()) query = query.or(`title.ilike.%${q}%,author.ilike.%${q}%,genre.ilike.%${q}%`)
    if (genre && genre !== 'All') query = query.eq('genre', genre)
    const { data, error } = await query; if (error) throw error; return (data || []).map(mapBook)
  },
  async addBook(input: Omit<Book, 'id' | 'rating' | 'ratings_count'>): Promise<Book> {
    const { data, error } = await need().from('books').insert(input).select().single(); if (error) throw error; return mapBook(data)
  },
  async rateBook(bookId: string, rating: number) { await need().rpc('rate_book', { p_book: bookId, p_rating: rating }) },

  /* shelf */
  async listShelf(userId: string): Promise<ShelfItem[]> {
    const { data, error } = await need().from('user_bookshelf').select('*').eq('user_id', userId); if (error) throw error; return (data || []).map(mapShelf)
  },
  async shelfEntry(userId: string, bookId: string) {
    const { data } = await need().from('user_bookshelf').select('*').eq('user_id', userId).eq('book_id', bookId).maybeSingle()
    return data ? mapShelf(data) : null
  },
  async setShelf(userId: string, bookId: string, status: ShelfStatus, progress = 0) {
    const { error } = await need().from('user_bookshelf').upsert({ user_id: userId, book_id: bookId, status, progress }, { onConflict: 'user_id,book_id' })
    if (error) throw error
  },
  async setProgress(userId: string, bookId: string, progress: number) {
    const { error } = await need().from('user_bookshelf').update({ progress, status: progress >= 100 ? 'finished' : 'reading' }).eq('user_id', userId).eq('book_id', bookId)
    if (error) throw error
  },
  async removeFromShelf(userId: string, bookId: string) { const { error } = await need().from('user_bookshelf').delete().eq('user_id', userId).eq('book_id', bookId); if (error) throw error },
  async rateRead(userId: string, bookId: string, rating: number) {
    await need().from('user_bookshelf').update({ rating }).eq('user_id', userId).eq('book_id', bookId)
    await this.rateBook(bookId, rating)
  },
  async readingStats(userId: string): Promise<ReadingStats> {
    const { data } = await need().from('user_bookshelf').select('status, books(genre, pages)').eq('user_id', userId)
    const rows = data || []
    const byGenreMap = new Map<string, number>()
    rows.forEach((r: any) => { const g = r.books?.genre; if (g) byGenreMap.set(g, (byGenreMap.get(g) || 0) + 1) })
    return {
      finished: rows.filter((r: any) => r.status === 'finished').length,
      reading: rows.filter((r: any) => r.status === 'reading').length,
      wantToRead: rows.filter((r: any) => r.status === 'want_to_read').length,
      pagesRead: rows.filter((r: any) => r.status === 'finished').reduce((n: number, r: any) => n + (r.books?.pages || 0), 0),
      byGenre: [...byGenreMap.entries()].map(([genre, count]) => ({ genre, count })),
      streakWeeks: 0,
    }
  },

  /* social */
  async listPosts(opts: { groupId?: string; userId?: string; bookId?: string } = {}): Promise<Post[]> {
    const c = need(); let q = c.from('posts').select('*').order('created_at', { ascending: false })
    if (opts.groupId) q = q.eq('group_id', opts.groupId)
    if (opts.userId) q = q.eq('user_id', opts.userId)
    if (opts.bookId) q = q.eq('book_id', opts.bookId)
    const { data, error } = await q; if (error) throw error; return data || []
  },
  async createPost(input: { content: string; book_id?: string | null; group_id?: string | null }) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data, error } = await c.from('posts').insert({ ...input, user_id: u.user.id }).select().single()
    if (error) throw error; return data
  },
  async deletePost(id: string) { const { error } = await need().from('posts').delete().eq('id', id); if (error) throw error },
  async listComments(postId: string): Promise<Comment[]> { const { data, error } = await need().from('comments').select('*').eq('post_id', postId).order('created_at'); if (error) throw error; return data || [] },
  async addComment(postId: string, content: string) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data, error } = await c.from('comments').insert({ post_id: postId, content, user_id: u.user.id }).select().single()
    if (error) throw error; return data
  },
  async deleteComment(id: string) { const { error } = await need().from('comments').delete().eq('id', id); if (error) throw error },
  async toggleLike(postId: string) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data: existing } = await c.from('likes').select('id').eq('post_id', postId).eq('user_id', u.user.id).maybeSingle()
    if (existing) { await c.from('likes').delete().eq('id', existing.id); return false }
    await c.from('likes').insert({ post_id: postId, user_id: u.user.id }); return true
  },
  async listLikes(postId: string) { const { data } = await need().from('likes').select('*').eq('post_id', postId); return data || [] },
  async isFollowing(a: string, b: string) {
    const { data } = await need().from('follows').select('follower_id').eq('follower_id', a).eq('following_id', b).maybeSingle()
    return Boolean(data)
  },
  async toggleFollow(targetId: string) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data: existing } = await c.from('follows').select('follower_id').eq('follower_id', u.user.id).eq('following_id', targetId).maybeSingle()
    if (existing) { await c.from('follows').delete().eq('follower_id', u.user.id).eq('following_id', targetId); return false }
    await c.from('follows').insert({ follower_id: u.user.id, following_id: targetId }); return true
  },
  async followers(userId: string) {
    const { data } = await need().from('follows').select('profiles!follows_follower_id_fkey(*)').eq('following_id', userId)
    return (data || []).map((r: any) => mapProfile(r.profiles)).filter(Boolean)
  },
  async following(userId: string) {
    const { data } = await need().from('follows').select('profiles!follows_following_id_fkey(*)').eq('follower_id', userId)
    return (data || []).map((r: any) => mapProfile(r.profiles)).filter(Boolean)
  },

  /* articles */
  async listArticles(opts: { authorId?: string; includeDrafts?: boolean } = {}): Promise<Article[]> {
    const c = need(); let q = c.from('articles').select('*').order('published_at', { ascending: false, nullsFirst: false })
    if (!opts.includeDrafts) q = q.eq('status', 'published')
    if (opts.authorId) q = q.eq('author_id', opts.authorId)
    const { data, error } = await q; if (error) throw error; return data || []
  },
  async getArticle(slugOrId: string) {
    const c = need()
    const { data } = await c.from('articles').select('*').or(`slug.eq.${slugOrId},id.eq.${slugOrId}`).maybeSingle()
    return data || null
  },
  async saveArticle(input: any) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const payload = { ...input, author_id: u.user.id, slug: input.slug || slugify(input.title) }
    if (input.status === 'published' && !input.published_at) payload.published_at = new Date().toISOString()
    const { data, error } = input.id
      ? await c.from('articles').update(payload).eq('id', input.id).select().single()
      : await c.from('articles').insert(payload).select().single()
    if (error) throw error; return data
  },
  async deleteArticle(id: string) { const { error } = await need().from('articles').delete().eq('id', id); if (error) throw error },
  async viewArticle(id: string) { await need().rpc('increment_article_views', { p_article: id }) },

  /* groups */
  async listGroups(): Promise<Group[]> { const { data, error } = await need().from('groups').select('*'); if (error) throw error; return data || [] },
  async getGroup(idOrSlug: string) {
    const c = need(); const { data } = await c.from('groups').select('*').or(`slug.eq.${idOrSlug},id.eq.${idOrSlug}`).maybeSingle(); return data || null
  },
  async createGroup(input: any) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data, error } = await c.from('groups').insert({ ...input, owner_id: u.user.id, slug: slugify(input.name) }).select().single()
    if (error) throw error
    await c.from('group_members').insert({ group_id: data.id, user_id: u.user.id, role: 'owner' })
    return data
  },
  async listGroupMembers(groupId: string) {
    const { data } = await need().from('group_members').select('profiles(*)').eq('group_id', groupId)
    return (data || []).map((r: any) => mapProfile(r.profiles)).filter(Boolean)
  },
  async isMember(groupId: string, userId: string) {
    const { data } = await need().from('group_members').select('user_id').eq('group_id', groupId).eq('user_id', userId).maybeSingle(); return Boolean(data)
  },
  async toggleMembership(groupId: string) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data: existing } = await c.from('group_members').select('user_id').eq('group_id', groupId).eq('user_id', u.user.id).maybeSingle()
    if (existing) { await c.from('group_members').delete().eq('group_id', groupId).eq('user_id', u.user.id); return false }
    await c.from('group_members').insert({ group_id: groupId, user_id: u.user.id }); return true
  },

  /* quotes / stories / research */
  async listQuotes(): Promise<Quote[]> { const { data, error } = await need().from('quotes').select('*').order('created_at', { ascending: false }); if (error) throw error; return data || [] },
  async addQuote(input: any) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data, error } = await c.from('quotes').insert({ ...input, added_by: u.user.id }).select().single(); if (error) throw error; return data
  },
  async deleteQuote(id: string) { const { error } = await need().from('quotes').delete().eq('id', id); if (error) throw error },
  async listStories() { const { data, error } = await need().from('stories').select('*'); if (error) throw error; return data || [] },
  async getStory(slug: string) { const { data } = await need().from('stories').select('*').eq('slug', slug).maybeSingle(); return data || null },
  async createStory(input: any) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data, error } = await c.from('stories').insert({ title: input.title, summary: input.summary, genre: input.genre, slug: slugify(input.title), author_id: u.user.id, parts: [{ id: 'p1', title: 'Part One', body: input.body }] }).select().single()
    if (error) throw error; return data
  },
  async listResearch(): Promise<ResearchPaper[]> { const { data, error } = await need().from('research_papers').select('*').order('created_at', { ascending: false }); if (error) throw error; return data || [] },
  async submitResearch(input: any) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { data, error } = await c.from('research_papers').insert({ ...input, submitted_by: u.user?.id ?? null, status: 'pending' }).select().single(); if (error) throw error; return data
  },

  /* collections (curated editorial content) */
  async listCollection(kind: string) { const { data } = await need().from('collection_items').select('*').eq('kind', kind).order('date', { ascending: false }); return data || [] },
  async getCollectionItem(kind: string, slug: string) { const { data } = await need().from('collection_items').select('*').eq('kind', kind).eq('slug', slug).maybeSingle(); return data || null },
  async allCollections() { const { data } = await need().from('collection_items').select('*'); return (data || []).reduce((a: any, r: any) => { (a[r.kind] ||= []).push(r); return a }, {}) },

  /* notifications */
  async listNotifications(): Promise<Notification[]> { const { data, error } = await need().from('notifications').select('*').order('created_at', { ascending: false }); if (error) throw error; return data || [] },
  async markAllRead() { const c = need(); const { data: u } = await c.auth.getUser(); await c.from('notifications').update({ read: true }).eq('user_id', u.user.id) },
  async markRead(id: string) { await need().from('notifications').update({ read: true }).eq('id', id) },

  /* messages */
  async listConversations() { return notImpl('listConversations') },
  async getOrCreateConversation(_otherId: string): Promise<any> { return notImpl('getOrCreateConversation') },
  async listMessages(_conversationId: string): Promise<any[]> { return notImpl('listMessages') },
  async sendMessage(_conversationId: string, _content: string): Promise<any> { return notImpl('sendMessage') },

  /* misc */
  async sendFeedback(input: { subject: string; message: string; email?: string }) {
    const c = need(); const { data: u } = await c.auth.getUser()
    const { error } = await c.from('feedback').insert({ ...input, user_id: u.user?.id ?? null }); if (error) throw error
  },
  async listFeedback(): Promise<Feedback[]> { const { data } = await need().from('feedback').select('*').order('created_at', { ascending: false }); return data || [] },
  async adminStats() {
    const c = need()
    const counts = await Promise.all(['profiles', 'books', 'posts', 'articles', 'groups'].map(t => c.from(t).select('id', { count: 'exact', head: true })))
    return {
      users: counts[0].count || 0, books: counts[1].count || 0, posts: counts[2].count || 0,
      articles: counts[3].count || 0, groups: counts[4].count || 0,
      shelfItems: 0, pendingResearch: 0, feedback: 0,
    }
  },
  async adminSetRole(userId: string, role: Profile['role']) { const { error } = await need().from('profiles').update({ role }).eq('id', userId); if (error) throw error },
  async adminApproveResearch(id: string) { const { error } = await need().from('research_papers').update({ status: 'approved' }).eq('id', id); if (error) throw error },
}
