import { Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import RequireAuth from '@/pages/RequireAuth'
import Home from '@/pages/Home'
import Library from '@/pages/Library'
import BookDetail from '@/pages/BookDetail'
import Bookshelf from '@/pages/Bookshelf'
import Dashboard from '@/pages/Dashboard'
import ReadingStats from '@/pages/ReadingStats'
import Social from '@/pages/Social'
import Groups from '@/pages/Groups'
import GroupDetail from '@/pages/GroupDetail'
import ReaderProfile from '@/pages/ReaderProfile'
import ReaderMap from '@/pages/ReaderMap'
import Articles from '@/pages/Articles'
import ArticleDetail from '@/pages/ArticleDetail'
import ArticleEditor from '@/pages/ArticleEditor'
import MyArticles from '@/pages/MyArticles'
import SignIn from '@/pages/SignIn'
import SignUp from '@/pages/SignUp'
import ResetPassword from '@/pages/ResetPassword'
import Quotes from '@/pages/Quotes'
import Stories from '@/pages/Stories'
import StoryDetail from '@/pages/StoryDetail'
import Research from '@/pages/Research'
import ResearchSubmit from '@/pages/ResearchSubmit'
import Discovery from '@/pages/Discovery'
import Genres from '@/pages/Genres'
import Authors from '@/pages/Authors'
import CollectionPage from '@/pages/CollectionPage'
import Notifications from '@/pages/Notifications'
import Messages from '@/pages/Messages'
import Settings from '@/pages/Settings'
import Admin from '@/pages/Admin'
import Feedback from '@/pages/Feedback'
import DocPage from '@/pages/DocPage'
import NotFound from '@/pages/NotFound'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/library" element={<Library />} />
        <Route path="/book/:id" element={<BookDetail />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/discovery" element={<Discovery />} />
        <Route path="/genres" element={<Genres />} />
        <Route path="/genres/:slug" element={<Genres />} />
        <Route path="/authors" element={<Authors />} />
        <Route path="/author/:slug" element={<Authors />} />
        <Route path="/map" element={<ReaderMap />} />
        <Route path="/reader-map" element={<ReaderMap />} />
        <Route path="/social" element={<Social />} />
        <Route path="/activity" element={<Social />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/groups/:id" element={<GroupDetail />} />
        <Route path="/reader/:id" element={<ReaderProfile />} />
        <Route path="/author-profile/:authorName" element={<ReaderProfile />} />
        <Route path="/articles" element={<Articles />} />
        <Route path="/articles/:slug" element={<ArticleDetail />} />
        <Route path="/articles/write" element={<RequireAuth><ArticleEditor /></RequireAuth>} />
        <Route path="/articles/edit/:id" element={<RequireAuth><ArticleEditor /></RequireAuth>} />
        <Route path="/articles/my" element={<RequireAuth><MyArticles /></RequireAuth>} />
        <Route path="/my-articles" element={<RequireAuth><MyArticles /></RequireAuth>} />
        <Route path="/journal" element={<Articles />} />
        <Route path="/quotes" element={<Quotes />} />
        <Route path="/stories" element={<Stories />} />
        <Route path="/stories/:storyId" element={<StoryDetail />} />
        <Route path="/stories/:storyId/part/:partNumber" element={<StoryDetail />} />
        <Route path="/story" element={<Stories />} />
        <Route path="/research-papers" element={<Research />} />
        <Route path="/research-papers/submit" element={<RequireAuth><ResearchSubmit /></RequireAuth>} />
        <Route path="/research-network/:workId" element={<Research />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/bookshelf" element={<RequireAuth><Bookshelf /></RequireAuth>} />
        <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/reading-stats" element={<RequireAuth><ReadingStats /></RequireAuth>} />
        <Route path="/stats" element={<RequireAuth><ReadingStats /></RequireAuth>} />
        <Route path="/notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
        <Route path="/messages" element={<RequireAuth><Messages /></RequireAuth>} />
        <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><Settings /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth role="admin"><Admin /></RequireAuth>} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/about" element={<DocPage kind="about" />} />
        <Route path="/help" element={<DocPage kind="help" />} />
        <Route path="/help-center" element={<DocPage kind="help" />} />
        <Route path="/privacy" element={<DocPage kind="privacy" />} />
        <Route path="/cookies" element={<DocPage kind="cookies" />} />
        <Route path="/cookie-policy" element={<DocPage kind="cookies" />} />
        <Route path="/community-guidelines" element={<DocPage kind="guidelines" />} />
        <Route path="/open-source-licenses" element={<DocPage kind="licenses" />} />
        <Route path="/dmca" element={<DocPage kind="dmca" />} />
        <Route path="/scientists" element={<CollectionPage kind="scientists" />} />
        <Route path="/scientists/:slug" element={<CollectionPage kind="scientists" />} />
        <Route path="/social-activists" element={<CollectionPage kind="social-activists" />} />
        <Route path="/social-activists/:slug" element={<CollectionPage kind="social-activists" />} />
        <Route path="/freedom-fighters" element={<CollectionPage kind="freedom-fighters" />} />
        <Route path="/freedom-fighters/:slug" element={<CollectionPage kind="freedom-fighters" />} />
        <Route path="/life-stories" element={<CollectionPage kind="life-stories" />} />
        <Route path="/life-stories/:slug" element={<CollectionPage kind="life-stories" />} />
        <Route path="/community-stories" element={<CollectionPage kind="community-stories" />} />
        <Route path="/community-stories/:slug" element={<CollectionPage kind="community-stories" />} />
        <Route path="/from-page-to-screen" element={<CollectionPage kind="from-page-to-screen" />} />
        <Route path="/from-page-to-screen/:slug" element={<CollectionPage kind="from-page-to-screen" />} />
        <Route path="/events" element={<CollectionPage kind="events" />} />
        <Route path="/events/:slug" element={<CollectionPage kind="events" />} />
        <Route path="/publishers" element={<CollectionPage kind="publishers" />} />
        <Route path="/publishers/:slug" element={<CollectionPage kind="publishers" />} />
        <Route path="/news" element={<CollectionPage kind="news" />} />
        <Route path="/news/:slug" element={<CollectionPage kind="news" />} />
        <Route path="/blog" element={<CollectionPage kind="news" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
