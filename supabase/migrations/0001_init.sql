-- Sam — social reading platform
-- Reconstructed schema (clean-room). Apply with: supabase db push
-- Every table has RLS enabled. No table is readable by anon except public content.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- helpers
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

create or replace function public.is_moderator()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin','moderator'));
$$;

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  username      citext unique not null,
  display_name  text not null,
  bio           text default '',
  avatar_url    text,
  city          text,
  country       text,
  website       text,
  lat           double precision,
  lng           double precision,
  role          text not null default 'user' check (role in ('user','moderator','admin')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists profiles_username_idx on public.profiles (lower(username));

-- auto-create a profile for each new auth user
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', 'reader_' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  ) on conflict (id) do nothing;
  insert into public.settings (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end $$;

-- ---------------------------------------------------------------- books
create table if not exists public.books (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  author      text not null,
  genre       text not null default 'General',
  year        int,
  pages       int,
  language    text default 'en',
  cover_url   text,
  description text default '',
  rating      numeric(3,2) default 0,
  ratings     int default 0,
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists books_genre_idx on public.books (genre);
create index if not exists books_title_trgm_idx on public.books (lower(title));

-- ---------------------------------------------------------------- shelf
create table if not exists public.shelf_items (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  book_id    uuid not null references public.books(id) on delete cascade,
  status     text not null default 'want_to_read'
             check (status in ('want_to_read','reading','finished','dnf')),
  progress   int not null default 0 check (progress between 0 and 100),
  rating     int check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id)
);
create index if not exists shelf_user_idx on public.shelf_items (user_id, status);

create table if not exists public.reading_progress (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  book_id    uuid not null references public.books(id) on delete cascade,
  page       int not null default 0,
  percent    int not null default 0 check (percent between 0 and 100),
  logged_at  timestamptz not null default now()
);
create index if not exists progress_user_book_idx on public.reading_progress (user_id, book_id, logged_at desc);

-- ---------------------------------------------------------------- social
create table if not exists public.posts (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid not null references public.profiles(id) on delete cascade,
  group_id   uuid,
  book_id    uuid references public.books(id) on delete set null,
  content    text not null check (char_length(content) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists posts_author_idx on public.posts (author_id, created_at desc);
create index if not exists posts_group_idx on public.posts (group_id, created_at desc);

create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  author_id  uuid not null references public.profiles(id) on delete cascade,
  content    text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on public.comments (post_id, created_at);

create table if not exists public.likes (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  post_id    uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  followee_id uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);

-- ---------------------------------------------------------------- articles
create table if not exists public.articles (
  id           uuid primary key default gen_random_uuid(),
  author_id    uuid not null references public.profiles(id) on delete cascade,
  title        text not null,
  slug         text unique not null,
  excerpt      text default '',
  body         text not null,
  tags         text[] default '{}',
  status       text not null default 'draft' check (status in ('draft','published')),
  views        int not null default 0,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists articles_status_idx on public.articles (status, published_at desc);
create index if not exists articles_author_idx on public.articles (author_id);

-- ---------------------------------------------------------------- groups
create table if not exists public.groups (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  name        text not null,
  slug        text unique not null,
  description text default '',
  book_id     uuid references public.books(id) on delete set null,
  privacy     text not null default 'public' check (privacy in ('public','private')),
  created_at  timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id  uuid not null references public.groups(id) on delete cascade,
  user_id   uuid not null references public.profiles(id) on delete cascade,
  role      text not null default 'member' check (role in ('member','owner')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

alter table public.posts
  add constraint posts_group_fk foreign key (group_id) references public.groups(id) on delete cascade;

-- ---------------------------------------------------------------- editorial
create table if not exists public.quotes (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid references public.profiles(id) on delete set null,
  book_id   uuid references public.books(id) on delete set null,
  text      text not null,
  page      int,
  created_at timestamptz not null default now()
);

create table if not exists public.stories (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid not null references public.profiles(id) on delete cascade,
  title      text not null,
  slug       text unique not null,
  synopsis   text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.story_parts (
  id         uuid primary key default gen_random_uuid(),
  story_id   uuid not null references public.stories(id) on delete cascade,
  part_no    int not null,
  title      text not null,
  body       text not null,
  created_at timestamptz not null default now(),
  unique (story_id, part_no)
);

create table if not exists public.research_papers (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.profiles(id) on delete set null,
  title      text not null,
  authors    text not null,
  abstract   text not null,
  topic      text not null,
  url        text,
  status     text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists research_status_idx on public.research_papers (status);

create table if not exists public.collection_items (
  id        uuid primary key default gen_random_uuid(),
  kind      text not null,
  slug      text not null,
  title     text not null,
  excerpt   text default '',
  body      text default '',
  date      date default current_date,
  meta      jsonb default '{}'::jsonb,
  unique (kind, slug)
);

-- ---------------------------------------------------------------- messaging
create table if not exists public.conversations (
  id              uuid primary key default gen_random_uuid(),
  last_message    text,
  last_message_at timestamptz default now(),
  created_at      timestamptz not null default now()
);

create table if not exists public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id       uuid not null references public.profiles(id) on delete cascade,
  content         text not null check (char_length(content) between 1 and 4000),
  read            boolean not null default false,
  created_at      timestamptz not null default now()
);
create index if not exists messages_conv_idx on public.messages (conversation_id, created_at);

-- ---------------------------------------------------------------- notifications / settings / feedback
create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  title      text not null,
  body       text default '',
  link       text,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications (user_id, read, created_at desc);

create table if not exists public.settings (
  user_id             uuid primary key references public.profiles(id) on delete cascade,
  theme               text not null default 'system' check (theme in ('system','light','dark')),
  reading_goal        int not null default 24,
  language            text not null default 'en',
  show_location       boolean not null default true,
  show_shelf          boolean not null default true,
  email_notifications boolean not null default true,
  push_notifications  boolean not null default false,
  updated_at          timestamptz not null default now()
);

create table if not exists public.feedback (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.profiles(id) on delete set null,
  email      text,
  subject    text not null,
  message    text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- triggers
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists shelf_touch on public.shelf_items;
create trigger shelf_touch before update on public.shelf_items
  for each row execute function public.touch_updated_at();

drop trigger if exists articles_touch on public.articles;
create trigger articles_touch before update on public.articles
  for each row execute function public.touch_updated_at();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- notify post author on comment
create or replace function public.notify_on_comment()
returns trigger language plpgsql security definer set search_path = public as $$
declare owner uuid;
begin
  select author_id into owner from public.posts where id = new.post_id;
  if owner is not null and owner <> new.author_id then
    insert into public.notifications (user_id, title, body, link)
    values (owner, 'New comment on your post', left(new.content, 160), '/social');
  end if;
  return new;
end $$;

drop trigger if exists comment_notify on public.comments;
create trigger comment_notify after insert on public.comments
  for each row execute function public.notify_on_comment();

-- notify followee
create or replace function public.notify_on_follow()
returns trigger language plpgsql security definer set search_path = public as $$
declare who text;
begin
  select display_name into who from public.profiles where id = new.follower_id;
  insert into public.notifications (user_id, title, body, link)
  values (new.followee_id, coalesce(who,'Someone') || ' started following you', '', '/reader/' || new.follower_id);
  return new;
end $$;

drop trigger if exists follow_notify on public.follows;
create trigger follow_notify after insert on public.follows
  for each row execute function public.notify_on_follow();

-- bump conversation preview
create or replace function public.bump_conversation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.conversations
     set last_message = left(new.content, 140), last_message_at = new.created_at
   where id = new.conversation_id;
  return new;
end $$;

drop trigger if exists message_bump on public.messages;
create trigger message_bump after insert on public.messages
  for each row execute function public.bump_conversation();

-- ---------------------------------------------------------------- RLS
alter table public.profiles            enable row level security;
alter table public.books               enable row level security;
alter table public.shelf_items         enable row level security;
alter table public.reading_progress    enable row level security;
alter table public.posts               enable row level security;
alter table public.comments            enable row level security;
alter table public.likes               enable row level security;
alter table public.follows             enable row level security;
alter table public.articles            enable row level security;
alter table public.groups              enable row level security;
alter table public.group_members       enable row level security;
alter table public.quotes              enable row level security;
alter table public.stories             enable row level security;
alter table public.story_parts         enable row level security;
alter table public.research_papers     enable row level security;
alter table public.collection_items    enable row level security;
alter table public.conversations       enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages            enable row level security;
alter table public.notifications       enable row level security;
alter table public.settings            enable row level security;
alter table public.feedback            enable row level security;

-- profiles: public read, self write
create policy "profiles readable" on public.profiles for select using (true);
create policy "profiles self update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles self insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles admin update" on public.profiles for update using (public.is_admin());

-- books: public read, authenticated insert
create policy "books readable" on public.books for select using (true);
create policy "books insert auth" on public.books for insert to authenticated with check (true);
create policy "books update owner" on public.books for update using (created_by = auth.uid() or public.is_moderator());

-- shelf: owner + visibility setting
create policy "shelf readable" on public.shelf_items for select using (
  user_id = auth.uid()
  or exists (select 1 from public.settings s where s.user_id = shelf_items.user_id and s.show_shelf)
);
create policy "shelf insert own" on public.shelf_items for insert with check (user_id = auth.uid());
create policy "shelf update own" on public.shelf_items for update using (user_id = auth.uid());
create policy "shelf delete own" on public.shelf_items for delete using (user_id = auth.uid());

-- progress: owner only
create policy "progress own" on public.reading_progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- posts
create policy "posts readable" on public.posts for select using (true);
create policy "posts insert own" on public.posts for insert with check (author_id = auth.uid());
create policy "posts delete own or mod" on public.posts for delete using (author_id = auth.uid() or public.is_moderator());

-- comments
create policy "comments readable" on public.comments for select using (true);
create policy "comments insert own" on public.comments for insert with check (author_id = auth.uid());
create policy "comments delete own or mod" on public.comments for delete using (author_id = auth.uid() or public.is_moderator());

-- likes
create policy "likes readable" on public.likes for select using (true);
create policy "likes own write" on public.likes for insert with check (user_id = auth.uid());
create policy "likes own delete" on public.likes for delete using (user_id = auth.uid());

-- follows
create policy "follows readable" on public.follows for select using (true);
create policy "follows own write" on public.follows for insert with check (follower_id = auth.uid());
create policy "follows own delete" on public.follows for delete using (follower_id = auth.uid());

-- articles: published public, drafts private
create policy "articles published readable" on public.articles for select
  using (status = 'published' or author_id = auth.uid() or public.is_moderator());
create policy "articles insert own" on public.articles for insert with check (author_id = auth.uid());
create policy "articles update own" on public.articles for update using (author_id = auth.uid());
create policy "articles delete own" on public.articles for delete using (author_id = auth.uid() or public.is_admin());

-- groups
create policy "public groups readable" on public.groups for select
  using (privacy = 'public' or owner_id = auth.uid()
         or exists (select 1 from public.group_members m where m.group_id = groups.id and m.user_id = auth.uid()));
create policy "groups insert own" on public.groups for insert with check (owner_id = auth.uid());
create policy "groups update owner" on public.groups for update using (owner_id = auth.uid());
create policy "groups delete owner" on public.groups for delete using (owner_id = auth.uid() or public.is_admin());

create policy "members readable" on public.group_members for select using (true);
create policy "members join self" on public.group_members for insert with check (user_id = auth.uid() or public.is_admin());
create policy "members leave self" on public.group_members for delete using (user_id = auth.uid() or public.is_admin());

-- editorial
create policy "quotes readable" on public.quotes for select using (true);
create policy "quotes insert own" on public.quotes for insert with check (user_id = auth.uid());
create policy "quotes delete own" on public.quotes for delete using (user_id = auth.uid() or public.is_moderator());

create policy "stories readable" on public.stories for select using (true);
create policy "stories insert own" on public.stories for insert with check (author_id = auth.uid());
create policy "story parts readable" on public.story_parts for select using (true);
create policy "story parts insert own" on public.story_parts for insert with check (
  exists (select 1 from public.stories s where s.id = story_parts.story_id and s.author_id = auth.uid()));

create policy "research approved readable" on public.research_papers for select
  using (status = 'approved' or user_id = auth.uid() or public.is_moderator());
create policy "research submit" on public.research_papers for insert with check (user_id = auth.uid());
create policy "research moderate" on public.research_papers for update using (public.is_moderator())
  with check (public.is_moderator());

create policy "collections readable" on public.collection_items for select using (true);
create policy "collections admin write" on public.collection_items for all using (public.is_admin()) with check (public.is_admin());

-- messaging
create policy "conversations for participants" on public.conversations for select using (
  exists (select 1 from public.conversation_participants p where p.conversation_id = conversations.id and p.user_id = auth.uid())
  or public.is_admin());
create policy "conversations create" on public.conversations for insert to authenticated with check (true);
create policy "participants readable" on public.conversation_participants for select using (
  user_id = auth.uid()
  or exists (select 1 from public.conversation_participants p where p.conversation_id = conversation_participants.conversation_id and p.user_id = auth.uid()));
create policy "participants insert" on public.conversation_participants for insert to authenticated with check (true);
create policy "messages readable" on public.messages for select using (
  exists (select 1 from public.conversation_participants p where p.conversation_id = messages.conversation_id and p.user_id = auth.uid()));
create policy "messages send" on public.messages for insert with check (sender_id = auth.uid());

-- notifications / settings / feedback
create policy "notifications own" on public.notifications for select using (user_id = auth.uid());
create policy "notifications own update" on public.notifications for update using (user_id = auth.uid());
create policy "notifications insert auth" on public.notifications for insert to authenticated with check (true);

create policy "settings own" on public.settings for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "feedback insert anyone" on public.feedback for insert with check (true);
create policy "feedback read mods" on public.feedback for select using (public.is_moderator());

-- ---------------------------------------------------------------- grants
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon;
grant all on all tables in schema public to authenticated;
alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public grant all on tables to authenticated;
