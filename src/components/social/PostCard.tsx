import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MessageCircle, Trash2, Send } from 'lucide-react'
import { Avatar, Button, Input, Textarea, useToast } from '@/components/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { Book, Comment, Post, Profile } from '@/lib/types'
import { timeAgo } from '@/lib/slug'
import { BookCover } from '@/components/book'

export function PostCard({ post, author, book, groupName }: { post: Post; author?: Profile; book?: Book; groupName?: string }) {
  const { user } = useAuth()
  const { push } = useToast()
  const [likes, setLikes] = useState(0)
  const [liked, setLiked] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [showComments, setShowComments] = useState(false)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let on = true
    Promise.all([api.listLikes(post.id), api.listComments(post.id)]).then(([ls, cs]) => {
      if (!on) return
      setLikes(ls.length); setLiked(Boolean(ls.find(l => l.user_id === user?.id))); setComments(cs.map((c: any) => ({ ...c, author: c.author || undefined })))
    })
    return () => { on = false }
  }, [post.id, user?.id])

  const [commentAuthors, setCommentAuthors] = useState<Record<string, Profile>>({})
  useEffect(() => {
    if (!showComments) return
    api.listProfiles().then(ps => setCommentAuthors(Object.fromEntries(ps.map(p => [p.id, p]))))
  }, [showComments])

  async function like() {
    if (!user) return push('Sign in to like posts.', 'error')
    try {
      const now = await api.toggleLike(post.id)
      setLiked(now); setLikes(n => n + (now ? 1 : -1))
    } catch (e: any) { push(e.message, 'error') }
  }
  async function comment() {
    if (!user) return push('Sign in to comment.', 'error')
    if (!draft.trim()) return
    setBusy(true)
    try {
      const c = await api.addComment(post.id, draft)
      setComments(cs => [...cs, c as Comment]); setDraft(''); push('Comment added.')
      const ps = await api.listProfiles(); setCommentAuthors(Object.fromEntries(ps.map(p => [p.id, p])))
    } catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }
  async function remove() {
    if (!confirm('Delete this post?')) return
    try { await api.deletePost(post.id); push('Post deleted.'); location.reload() } catch (e: any) { push(e.message, 'error') }
  }

  return (
    <article className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <Link to={`/reader/${author?.id}`}><Avatar name={author?.display_name || 'Reader'} src={author?.avatar_url} size={38} /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 text-sm">
            <Link to={`/reader/${author?.id}`} className="font-medium hover:text-primary">{author?.display_name || 'Reader'}</Link>
            <span className="text-muted-foreground">@{author?.username}</span>
            <span className="text-muted-foreground">· {timeAgo(post.created_at)}</span>
            {groupName && <span className="text-[11px] text-muted-foreground">in {groupName}</span>}
          </div>
          <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{post.content}</p>
          {book && (
            <Link to={`/book/${book.id}`} className="mt-3 flex items-center gap-2 rounded-md border border-border bg-secondary/40 p-2 hover:bg-secondary">
              <BookCover book={book} width={34} />
              <div className="min-w-0">
                <p className="truncate font-serif text-xs">{book.title}</p>
                <p className="truncate text-[11px] text-muted-foreground">{book.author}</p>
              </div>
            </Link>
          )}
          <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
            <button onClick={like} className="inline-flex items-center gap-1.5 hover:text-primary" aria-pressed={liked}>
              <Heart className={`h-4 w-4 ${liked ? 'fill-current text-primary' : ''}`} /> {likes}
            </button>
            <button onClick={() => setShowComments(s => !s)} className="inline-flex items-center gap-1.5 hover:text-primary">
              <MessageCircle className="h-4 w-4" /> {comments.length}
            </button>
            {user && (post.user_id === user.id || user.role === 'admin') && (
              <button onClick={remove} className="ml-auto hover:text-destructive" aria-label="Delete post"><Trash2 className="h-4 w-4" /></button>
            )}
          </div>
          {showComments && (
            <div className="mt-3 space-y-2 border-t border-border pt-3">
              {comments.length === 0 && <p className="text-xs text-muted-foreground">No comments yet — start the conversation.</p>}
              {comments.map(c => (
                <div key={c.id} className="flex gap-2">
                  <Avatar name={commentAuthors[c.user_id]?.display_name || 'Reader'} size={26} />
                  <div className="rounded-md bg-secondary/60 px-3 py-1.5 text-sm">
                    <span className="mr-1.5 font-medium">{commentAuthors[c.user_id]?.display_name || 'Reader'}</span>
                    <span className="text-muted-foreground">{c.content}</span>
                    <span className="ml-2 text-[10px] text-muted-foreground">{timeAgo(c.created_at)}</span>
                  </div>
                </div>
              ))}
              <div className="flex gap-2 pt-1">
                <Input value={draft} onChange={e => setDraft(e.target.value)} placeholder={user ? 'Write a reply…' : 'Sign in to reply'} onKeyDown={e => e.key === 'Enter' && comment()} />
                <Button size="icon" onClick={comment} loading={busy} aria-label="Send comment"><Send className="h-4 w-4" /></Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export function Composer({ onPosted, groupId, bookId }: { onPosted?: () => void; groupId?: string; bookId?: string }) {
  const { user } = useAuth()
  const { push } = useToast()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  if (!user) return (
    <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
      <Link to="/signin" className="font-medium text-primary hover:underline">Sign in</Link> to share what you are reading.
    </div>
  )
  async function submit() {
    if (!text.trim()) return
    setBusy(true)
    try { await api.createPost({ content: text, group_id: groupId || null, book_id: bookId || null }); setText(''); push('Posted.'); onPosted?.() }
    catch (e: any) { push(e.message, 'error') } finally { setBusy(false) }
  }
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex gap-3">
        <Avatar name={user.display_name} src={user.avatar_url} size={36} />
        <Textarea value={text} onChange={e => setText(e.target.value)} placeholder="What are you reading? What stopped you on the page?" className="min-h-[70px] border-0 bg-transparent shadow-none focus-visible:ring-0" />
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
        <span className="text-[11px] text-muted-foreground">{text.length}/600</span>
        <Button size="sm" onClick={submit} loading={busy} disabled={!text.trim()}>Post</Button>
      </div>
    </div>
  )
}
