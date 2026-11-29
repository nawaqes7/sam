import type { Book, Profile, Article, Group, Quote, Story, ResearchPaper, CollectionItem } from '@/lib/types'

const now = Date.now()
const iso = (daysAgo: number) => new Date(now - daysAgo * 864e5).toISOString()

export const seedProfiles: Profile[] = [
  { id: 'u_aarav', username: 'aarav', display_name: 'Aarav Mehta', bio: 'Reads two books at a time and reviews neither. Interested in Indian fiction, translation, and long walks between chapters.', city: 'Pune', country: 'India', lat: 18.52, lng: 73.85, role: 'admin', created_at: iso(400) },
  { id: 'u_meera', username: 'meera', display_name: 'Meera Iyer', bio: 'Poetry, essays, and marginalia. Currently rereading the Mahabharata one parva at a time.', city: 'Chennai', country: 'India', lat: 13.08, lng: 80.27, role: 'user', created_at: iso(320) },
  { id: 'u_daniel', username: 'daniel', display_name: 'Daniel Okafor', bio: 'Science writing and the history of ideas. I keep a notebook per book.', city: 'Lagos', country: 'Nigeria', lat: 6.52, lng: 3.37, role: 'moderator', created_at: iso(280) },
  { id: 'u_lena', username: 'lena', display_name: 'Lena Fischer', bio: 'Translator. German, English, and whatever the dictionary says.', city: 'Berlin', country: 'Germany', lat: 52.52, lng: 13.4, role: 'user', created_at: iso(240) },
  { id: 'u_yuki', username: 'yuki', display_name: 'Yuki Tanaka', bio: 'Short stories, quiet novels, and library cafes.', city: 'Kyoto', country: 'Japan', lat: 35.01, lng: 135.77, role: 'user', created_at: iso(180) },
  { id: 'u_sara', username: 'sara', display_name: 'Sara Haddad', bio: 'Book club organiser. Ask me for a recommendation and I will give you four.', city: 'Amman', country: 'Jordan', lat: 31.95, lng: 35.93, role: 'user', created_at: iso(150) },
]

export const seedBooks: Book[] = [
  { id: 'b_gitanjali', title: 'Gitanjali', author: 'Rabindranath Tagore', description: 'Song offerings that carry the reader from the domestic to the devotional. Tagore’s own English rendering, which introduced him to the world.', genre: 'Poetry', year: 1912, pages: 104, language: 'English', rating: 4.4, ratings_count: 1284 },
  { id: 'b_godaan', title: 'Godaan', author: 'Munshi Premchand', description: 'A novel of debt, land and dignity in rural India, following Hori and his family through one long, impossible season.', genre: 'Literary Fiction', year: 1936, pages: 392, language: 'Hindi', rating: 4.6, ratings_count: 2013 },
  { id: 'b_relativity', title: 'Relativity: The Special and General Theory', author: 'Albert Einstein', description: 'Einstein’s own plain-language account of special and general relativity, written for readers without the tensor calculus.', genre: 'Science', year: 1916, pages: 168, language: 'English', rating: 4.3, ratings_count: 940 },
  { id: 'b_meditations', title: 'Meditations', author: 'Marcus Aurelius', description: 'Private notes kept by a Roman emperor on attention, mortality and duty. Less philosophy than practice.', genre: 'Philosophy', year: 180, pages: 254, language: 'English', rating: 4.5, ratings_count: 3410 },
  { id: 'b_pride', title: 'Pride and Prejudice', author: 'Jane Austen', description: 'A comedy of manners where the sharpest criticism is spoken quietly, and the deepest feeling spoken least.', genre: 'Classic', year: 1813, pages: 432, language: 'English', rating: 4.4, ratings_count: 5201 },
  { id: 'b_ghost', title: 'The Ghost in the Machine', author: 'Arthur Koestler', description: 'A mid-century argument about the mismatch between the human brain and the systems humans build.', genre: 'Essays', year: 1967, pages: 384, language: 'English', rating: 4.0, ratings_count: 388 },
  { id: 'b_penitent', title: 'The Penitent', author: 'Isaac Bashevis Singer', description: 'A man returns to faith in a city that has no use for it. A short, stubborn novel about conscience.', genre: 'Literary Fiction', year: 1983, pages: 176, language: 'English', rating: 4.1, ratings_count: 512 },
  { id: 'b_breath', title: 'The House of Breath', author: 'Ashapurna Devi', description: 'Three generations of a Bengali household, told through the women who keep it running.', genre: 'Literary Fiction', year: 1956, pages: 296, language: 'Bengali', rating: 4.2, ratings_count: 470 },
  { id: 'b_cosmos', title: 'Cosmos', author: 'Carl Sagan', description: 'The universe as a story of information: how we came to know what we know, and what it costs to forget.', genre: 'Science', year: 1980, pages: 365, language: 'English', rating: 4.7, ratings_count: 4800 },
  { id: 'b_essays', title: 'Collected Essays', author: 'Virginia Woolf', description: 'The common reader, the modern novel, and the small honest sentence. Criticism that reads like conversation.', genre: 'Essays', year: 1925, pages: 288, language: 'English', rating: 4.4, ratings_count: 690 },
  { id: 'b_ramayana', title: 'The Ramayana', author: 'Valmiki', description: 'The Sanskrit epic of exile, loyalty and return, in a modern prose translation.', genre: 'Epic', year: 500, pages: 640, language: 'Sanskrit', rating: 4.6, ratings_count: 2210 },
  { id: 'b_atomic', title: 'Atomic Habits', author: 'James Clear', description: 'A practical account of how small environmental changes compound into behaviour.', genre: 'Self-Growth', year: 2018, pages: 320, language: 'English', rating: 4.3, ratings_count: 6120 },
]

export const seedArticles: Article[] = [
  { id: 'a1', author_id: 'u_meera', title: 'How reading slowly became a way of paying attention', slug: 'reading-slowly-paying-attention', excerpt: 'We are trained to finish. Perhaps the point of deep reading is to stay.', content: 'Reading slowly is not a technique, it is a decision about where to spend attention.\n\nWhen I started keeping one book open for a month instead of five open for a week, nothing about the text changed. What changed was the number of times I returned to the same paragraph and found something I had skipped.\n\n## The economics of finishing\n\nEvery reading app rewards completion. Streaks, counts, pages per hour. These are not evil, but they measure the wrong thing: they measure throughput where reading offers depth.\n\n## A different measure\n\nAsk instead: what did I carry out of the book into the rest of my week? A sentence I repeated. A question I kept. A disagreement I could not settle. Those things outlast the bookmark.\n\nThis platform began with that question. Not how many books, but how much of a book stays.', tags: ['reading', 'attention', 'essay'], status: 'published', created_at: iso(12), published_at: iso(12), views: 1840 },
  { id: 'a2', author_id: 'u_daniel', title: 'What science writing owes the reader', slug: 'what-science-writing-owes-the-reader', excerpt: 'Explaining is not the same as simplifying, and clarity is not the same as ease.', content: 'There is a difference between writing that makes a subject simple and writing that makes a reader capable.\n\n## Two failures\n\nThe first failure is jargon: language that keeps the reader outside. The second failure is false clarity: a metaphor that feels true and is not.\n\n## What to do instead\n\nName the thing. Say what is measured, what is inferred, and where the uncertainty sits. Then let the reader stand next to you and look.', tags: ['science', 'writing'], status: 'published', created_at: iso(9), published_at: iso(9), views: 960 },
  { id: 'a3', author_id: 'u_lena', title: 'Notes on translating a sentence twelve times', slug: 'notes-on-translating-a-sentence', excerpt: 'A sentence is a set of choices, and translation forces each one into the open.', content: 'The sentence was seven words. I rewrote it twelve times over four days.\n\nEach version was accurate. None of them was the same book.\n\n## Fidelity to what\n\nFidelity to meaning is easy to claim and hard to prove. Fidelity to rhythm is easier to hear and harder to defend. Fidelity to the reader is the one nobody admits to.\n\nI kept the twelfth version. It was the least literal and the most honest.', tags: ['translation', 'language'], status: 'published', created_at: iso(5), published_at: iso(5), views: 640 },
]

export const seedGroups: Group[] = [
  { id: 'g1', name: 'Slow Readers Circle', slug: 'slow-readers-circle', description: 'One book a month, one discussion a week. No spoilers in the first thread.', book_id: 'b_meditations', owner_id: 'u_meera', created_at: iso(90), privacy: 'public' },
  { id: 'g2', name: 'Science Between the Lines', slug: 'science-between-the-lines', description: 'Reading primary sources and the writing that explains them.', book_id: 'b_cosmos', owner_id: 'u_daniel', created_at: iso(70), privacy: 'public' },
  { id: 'g3', name: 'Translators’ Table', slug: 'translators-table', description: 'For people who read the same book twice, in two languages.', book_id: 'b_penitent', owner_id: 'u_lena', created_at: iso(40), privacy: 'public' },
]

export const seedQuotes: Quote[] = [
  { id: 'q1', text: 'The mind is everything. What you think you become.', author: 'Attributed to the Buddha', book_title: 'Dhammapada', added_by: 'u_meera', created_at: iso(20) },
  { id: 'q2', text: 'A book must be the axe for the frozen sea within us.', author: 'Franz Kafka', book_title: 'Letters to Oskar Pollak', added_by: 'u_lena', created_at: iso(16) },
  { id: 'q3', text: 'Somewhere, something incredible is waiting to be known.', author: 'Carl Sagan', book_title: 'Cosmos', added_by: 'u_daniel', created_at: iso(11) },
  { id: 'q4', text: 'Read not to contradict and confute, nor to believe and take for granted, but to weigh and consider.', author: 'Francis Bacon', book_title: 'Of Studies', added_by: 'u_aarav', created_at: iso(6) },
]

export const seedStories: Story[] = [
  { id: 's1', title: 'The Library at the End of the Lane', slug: 'the-library-at-the-end-of-the-lane', summary: 'A borrowed book returns itself, and the borrower follows.', genre: 'Quiet Fiction', author_id: 'u_yuki', created_at: iso(30),
    parts: [
      { id: 'p1', title: 'Part One — The Return', body: 'The book came back on a Tuesday, though nobody had taken it out.\n\nIt was on the returns trolley when I opened the library, spine out, exactly where I would have put it. Inside the front cover, someone had written a date in pencil: the eleventh of a month that had not happened yet.' },
      { id: 'p2', title: 'Part Two — The Shelf', body: 'I looked for the borrower. The card was blank, then not blank, the way a window fogs.\n\nThe shelf where the book belonged had been empty for eleven years. I put it back anyway.' },
    ] },
  { id: 's2', title: 'Fourteen Letters to a City', slug: 'fourteen-letters-to-a-city', summary: 'A correspondence between two readers who never meet.', genre: 'Epistolary', author_id: 'u_sara', created_at: iso(18),
    parts: [{ id: 'p1', title: 'Letter One', body: 'You asked me what the city sounds like at five in the morning. It sounds like a page turning.\n\nI am sending you the book you mentioned. Read the third chapter last.' }] },
]

export const seedResearch: ResearchPaper[] = [
  { id: 'r1', title: 'Shared reading and sustained attention: a field study', authors: 'K. Rao, M. Bhandari', abstract: 'An eight-week study of 214 participants comparing solitary and shared reading schedules against measures of sustained attention.', topic: 'Cognitive Science', status: 'approved', created_at: iso(25) },
  { id: 'r2', title: 'The economics of the public library in small towns', authors: 'S. Iqbal', abstract: 'A cost-benefit analysis of eleven municipal libraries, with attention to circulation and community programming.', topic: 'Social Science', status: 'approved', created_at: iso(19) },
  { id: 'r3', title: 'Translation drift in nineteenth-century prose', authors: 'L. Fischer', abstract: 'A corpus comparison of four English translations of the same German novel across 120 years.', topic: 'Linguistics', status: 'approved', created_at: iso(8) },
]

export const seedCollections: Record<string, CollectionItem[]> = {
  scientists: [
    { id: 'c1', kind: 'scientists', title: 'CV Raman', slug: 'cv-raman', excerpt: 'Physicist. Light scattering, and the argument that became a Nobel Prize.', body: 'Raman’s work on the scattering of light showed that a transparent medium changes the frequency of some of the light passing through it. The effect carries his name. He was the first Asian to receive a Nobel Prize in the sciences.', date: iso(60), meta: { field: 'Physics', country: 'India' } },
    { id: 'c2', kind: 'scientists', title: 'Marie Curie', slug: 'marie-curie', excerpt: 'Physicist and chemist. Two Nobel Prizes, one notebook still too radioactive to handle.', body: 'Curie’s investigation of radioactivity led to the discovery of polonium and radium. Her laboratory notebooks remain radioactive and are stored in lead-lined boxes.', date: iso(60), meta: { field: 'Physics, Chemistry', country: 'Poland / France' } },
    { id: 'c3', kind: 'scientists', title: 'Jagadish Chandra Bose', slug: 'jc-bose', excerpt: 'Physicist and biologist. Radio waves, plant response, and instruments built by hand.', body: 'Bose demonstrated millimetre-length radio waves before Marconi’s better-known experiments, and later built sensitive instruments to record the electrical response of plants.', date: iso(60), meta: { field: 'Physics, Plant Biology', country: 'India' } },
  ],
  'social-activists': [
    { id: 'c4', kind: 'social-activists', title: 'Savitribai Phule', slug: 'savitribai-phule', excerpt: 'Teacher. Opened one of the first schools for girls in India.', body: 'With her husband Jyotirao, Phule opened a school for girls in Pune in 1848, and later worked on widow remarriage and against caste-based exclusion. She wrote poetry in Marathi that is still read in schools.', date: iso(50), meta: { country: 'India' } },
    { id: 'c5', kind: 'social-activists', title: 'Rosa Parks', slug: 'rosa-parks', excerpt: 'Organiser. A refusal that became a movement.', body: 'Parks had been a civil-rights organiser for a decade before the Montgomery bus boycott. Her refusal was a decision taken by someone who already knew how to organise.', date: iso(50), meta: { country: 'United States' } },
  ],
  'freedom-fighters': [
    { id: 'c6', kind: 'freedom-fighters', title: 'Bhagat Singh', slug: 'bhagat-singh', excerpt: 'Revolutionary and writer. Jailed at 21, executed at 23.', body: 'Singh wrote extensively in prison — essays on freedom, on language, on what an independent India should be. Those writings matter more than the trial that made him famous.', date: iso(45), meta: { country: 'India' } },
    { id: 'c7', kind: 'freedom-fighters', title: 'Nelson Mandela', slug: 'nelson-mandela', excerpt: 'Twenty-seven years in prison, then a negotiated transition.', body: 'Mandela’s political achievement was not only survival but the decision to negotiate rather than retaliate. He wrote much of his early correspondence from prison.', date: iso(45), meta: { country: 'South Africa' } },
  ],
  'life-stories': [
    { id: 'c8', kind: 'life-stories', title: 'A year of reading at dawn', slug: 'a-year-of-reading-at-dawn', excerpt: 'What one reader learned from reading before the internet woke up.', body: 'I gave the first hour of the day to books, and nothing else. What changed was not the number of books but the quality of my attention for the rest of the day.', date: iso(14) },
    { id: 'c9', kind: 'life-stories', title: 'The book my father never finished', slug: 'the-book-my-father-never-finished', excerpt: 'A bookmark at page 84, left for thirty years.', body: 'He kept it on the shelf by the window and moved it twice, once to another house and once to another city. I read it in a week. I still do not know whether that was a betrayal.', date: iso(10) },
  ],
  'community-stories': [
    { id: 'c10', kind: 'community-stories', title: 'The street library in a bus shelter', slug: 'street-library-bus-shelter', excerpt: 'Two shelves, a laminated sign, and a rule against rules.', body: 'It began with eleven paperbacks left in a bus shelter with a note: take one, leave one. Eighteen months later there are three hundred books and a waiting list for the poetry shelf.', date: iso(22) },
  ],
  'from-page-to-screen': [
    { id: 'c11', kind: 'from-page-to-screen', title: 'The Remains of the Day — page and screen', slug: 'remains-of-the-day', excerpt: 'What the film keeps, and what only the novel can do.', body: 'Ishiguro’s novel works by withholding. The film must show what the prose only implies, and in showing it, changes the ache of the ending.', date: iso(35), meta: { book: 'The Remains of the Day', film: '1993, dir. James Ivory' } },
  ],
  news: [
    { id: 'c12', kind: 'news', title: 'A new translation of the Ramayana enters the public conversation', slug: 'new-ramayana-translation', excerpt: 'Reviewers disagree about the choice to keep the Sanskrit syntax.', body: 'The translation argues for preserving clause structure over modern smoothness. Critics are split, and the argument is a useful one about what translation is for.', date: iso(4) },
  ],
  events: [
    { id: 'c13', kind: 'events', title: 'Monthly Read-Aloud, Pune', slug: 'read-aloud-pune', excerpt: 'Bring one page. Read it to strangers. Stay for tea.', body: 'Second Saturday, 6pm. Free, no registration needed, wheelchair accessible. We read for forty minutes and talk for an hour.', date: iso(7), meta: { city: 'Pune', venue: 'Community Hall, FC Road' } },
  ],
  publishers: [
    { id: 'c14', kind: 'publishers', title: 'Small Press Index', slug: 'small-press-index', excerpt: 'Independent presses accepting unsolicited manuscripts.', body: 'A maintained list of independent publishers with open submission windows, average response times, and what they pay.', date: iso(30) },
  ],
}

export const seedLikes = (): { id: string; post_id: string; user_id: string }[] => []
export const seedPosts = () => [
  { id: 'p1', user_id: 'u_meera', book_id: 'b_meditations', group_id: 'g1', content: 'Book four, entry seven. “The universe is change; our life is what our thoughts make it.” Twelve words and I have been arguing with them all week.', created_at: iso(2) },
  { id: 'p2', user_id: 'u_daniel', book_id: 'b_cosmos', group_id: 'g2', content: 'Rereading the chapter on the library of Alexandria. Sagan writes about the loss of knowledge as a physical event, and it lands harder every year.', created_at: iso(3) },
  { id: 'p3', user_id: 'u_lena', book_id: 'b_penitent', group_id: 'g3', content: 'Translating the opening page again. The German has a word for the specific tiredness of returning home and English does not. Suggestions welcome.', created_at: iso(1) },
]
