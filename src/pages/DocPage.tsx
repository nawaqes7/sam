import { PageHeader, Card } from '@/components/ui'
import { Link } from 'react-router-dom'

type Doc = { title: string; eyebrow: string; body: string }
const DOCS: Record<string, Doc> = {
  about: { eyebrow: 'About', title: 'About Sam', body: `Sam is an independent, open-source rebuild of a social reading platform: shelves, groups, essays and a map of readers.\n\n## What it is\n\nA working product, not a mockup. Every page reads and writes real data — either from the local browser backend (the default) or from your own Supabase project.\n\n## What it is not\n\nIt is not affiliated with any other reading platform, and it does not contain anyone else's source code. It was written from scratch against an observed feature set. See PROVENANCE.md in the repository for the full accounting.\n\n## Why\n\nReading platforms tend to optimise for time-on-site. This one optimises for the opposite: enough structure to keep a record, little enough to leave you alone.` },
  help: { eyebrow: 'Support', title: 'Help centre', body: `## Getting started\n\nCreate an account, then add three books from the Library. Progress is saved as you go; you can move a book between shelves at any time.\n\n## Shelves\n\nFour states: Want to read, Reading, Finished, Set aside. Reading books carry a percentage. Marking a book finished unlocks a rating.\n\n## Writing\n\nOpen Write, add a title and body. “## ” at the start of a line makes a heading. Save a draft or publish; drafts are private.\n\n## Groups\n\nGroups have one book, a discussion and a member list. The owner cannot leave their own group.\n\n## Data\n\nWith the local backend your data lives in this browser. Clearing site data removes it. With Supabase it lives in your project, governed by row-level security.` },
  privacy: { eyebrow: 'Legal', title: 'Privacy policy', body: `This is a template policy for a self-hosted deployment. Replace it before going live.\n\n## What is collected\n\nOnly what you enter: display name, username, email, bio, optional city and coordinates, shelf entries, posts, comments, articles, quotes.\n\n## Where it goes\n\nWith the default local backend, nowhere — it stays in your browser. With Supabase, it is stored in the database project you configure.\n\n## What is not collected\n\nNo advertising identifiers, no third-party analytics, no cross-site tracking. The build ships without any analytics script.\n\n## Your control\n\nYou can edit or delete your content, hide your city from the map, or reset local data from Settings.` },
  cookies: { eyebrow: 'Legal', title: 'Cookie policy', body: `## Cookies\n\nThis app sets no tracking cookies. Theme preference and session state are kept in localStorage, which is not transmitted to a server.\n\n## Third parties\n\nNone by default. If you add analytics or a map tile provider, you must document it here.` },
  guidelines: { eyebrow: 'Community', title: 'Community guidelines', body: `## Be a reader first\n\nDisagree with books, not with people. Quote the passage you are arguing with.\n\n## No spam, no scraping\n\nDo not post affiliate links, do not republish other people's writing, do not mass-message.\n\n## Spoilers\n\nMark them. In group threads, keep the first discussion spoiler-free.\n\n## Moderation\n\nModerators can remove posts and close threads. Appeals go through Feedback.` },
  licenses: { eyebrow: 'Legal', title: 'Open-source licences', body: `This project is MIT licensed. It depends on: React (MIT), React Router (MIT), Vite (MIT), Tailwind CSS (MIT), lucide-react (ISC), clsx (MIT), tailwind-merge (MIT), @supabase/supabase-js (MIT), TypeScript (Apache-2.0).\n\nFonts: Inter and Source Serif 4, both SIL Open Font License 1.1, loaded from Google Fonts.` },
  dmca: { eyebrow: 'Legal', title: 'DMCA / takedown', body: `This deployment hosts no copyrighted book text. Book metadata and covers are placeholders.\n\nIf you believe content infringes your rights, send a notice identifying the material and its location to the address configured by the operator of this instance.` },
}

export default function DocPage({ kind, title, body }: { kind?: string; title?: string; body?: string }) {
  const doc = kind ? DOCS[kind] : undefined
  const t = title || doc?.title || 'Page'
  const b = body || doc?.body || 'Nothing here yet.'
  const blocks = b.split('\n').filter(Boolean)
  return (
    <article className="mx-auto max-w-3xl">
      <PageHeader eyebrow={doc?.eyebrow || 'Sam'} title={t} />
      <Card className="p-6">
        <div className="prose-reader">
          {blocks.map((line, i) => line.startsWith('## ') ? <h2 key={i}>{line.replace('## ', '')}</h2> : <p key={i}>{line}</p>)}
        </div>
      </Card>
      {kind === 'about' && <p className="mt-4 text-center text-xs text-muted-foreground"><Link to="/open-source-licenses" className="text-primary hover:underline">Open-source licences</Link> · <Link to="/privacy" className="text-primary hover:underline">Privacy</Link></p>}
    </article>
  )
}
