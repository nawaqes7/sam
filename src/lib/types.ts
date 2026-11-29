export type Role = 'user' | 'moderator' | 'admin'
export type ShelfStatus = 'want_to_read' | 'reading' | 'finished' | 'dnf'

export interface Profile {
  id: string
  username: string
  display_name: string
  avatar_url?: string | null
  bio?: string
  city?: string
  country?: string
  lat?: number
  lng?: number
  website?: string
  role: Role
  created_at: string
}

export interface Book {
  id: string
  title: string
  author: string
  cover_url?: string
  description: string
  genre: string
  year?: number
  pages?: number
  language: string
  rating: number
  ratings_count: number
  isbn?: string
}

export interface ShelfItem {
  id: string
  user_id: string
  book_id: string
  status: ShelfStatus
  progress: number
  rating?: number | null
  created_at: string
  updated_at: string
}

export interface Post {
  id: string
  user_id: string
  book_id?: string | null
  group_id?: string | null
  content: string
  created_at: string
}

export interface Comment {
  id: string
  post_id: string
  user_id: string
  content: string
  created_at: string
}

export interface Follow { follower_id: string; following_id: string; created_at: string }

export interface Article {
  id: string
  author_id: string
  title: string
  slug: string
  excerpt: string
  content: string
  cover_url?: string | null
  tags: string[]
  status: 'draft' | 'published'
  created_at: string
  published_at?: string | null
  views: number
}

export interface Group {
  id: string
  name: string
  slug: string
  description: string
  book_id?: string | null
  owner_id: string
  created_at: string
  privacy: 'public' | 'private'
}

export interface GroupMember { group_id: string; user_id: string; role: 'member' | 'owner'; joined_at: string }

export interface Quote { id: string; text: string; author: string; book_title?: string; added_by: string; created_at: string }

export interface StoryPart { id: string; title: string; body: string }
export interface Story {
  id: string
  title: string
  slug: string
  summary: string
  genre: string
  author_id: string
  cover_url?: string | null
  created_at: string
  parts: StoryPart[]
}

export interface Message { id: string; conversation_id: string; sender_id: string; content: string; created_at: string; read: boolean }
export interface Conversation { id: string; participants: string[]; last_message_at: string; last_message?: string }

export interface Notification {
  id: string
  user_id: string
  type: 'follow' | 'like' | 'comment' | 'message' | 'system' | 'group'
  actor_id?: string | null
  title: string
  body?: string
  link?: string
  read: boolean
  created_at: string
}

export interface Settings {
  user_id: string
  theme: 'system' | 'light' | 'dark'
  email_notifications: boolean
  push_notifications: boolean
  show_location: boolean
  show_shelf: boolean
  language: string
  reading_goal: number
}

export interface ResearchPaper {
  id: string
  title: string
  authors: string
  abstract: string
  topic: string
  url?: string
  submitted_by?: string | null
  status: 'pending' | 'approved'
  created_at: string
}

export interface CollectionItem {
  id: string
  kind: string
  title: string
  slug: string
  excerpt: string
  body: string
  cover_url?: string | null
  date: string
  meta?: Record<string, string>
}

export interface Feedback { id: string; user_id?: string | null; email?: string; subject: string; message: string; created_at: string }

export interface ReadingStats {
  finished: number
  reading: number
  wantToRead: number
  pagesRead: number
  byGenre: { genre: string; count: number }[]
  streakWeeks: number
}
