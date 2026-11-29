import { JSDOM, VirtualConsole } from 'jsdom'
import fs from 'node:fs'

const bundle = fs.readFileSync('dist-smoke/app.js', 'utf8')
const html = fs.readFileSync('dist-smoke/index.html', 'utf8').replace(/<script[^>]*src=[^>]*><\/script>/g, '')

const routes = [
  '/', '/library', '/book/b_meditations', '/discovery', '/genres', '/genres/philosophy',
  '/authors', '/map', '/social', '/activity', '/groups', '/groups/g1', '/reader/u_meera',
  '/articles', '/quotes', '/stories', '/stories/s1', '/research-papers', '/signin', '/signup',
  '/reset-password', '/feedback', '/about', '/help-center', '/privacy', '/cookies',
  '/community-guidelines', '/open-source-licenses', '/dmca', '/scientists',
  '/social-activists', '/freedom-fighters', '/life-stories', '/community-stories',
  '/from-page-to-screen', '/events', '/publishers', '/news', '/blog', '/nope-404',
  // auth-gated: must render the sign-in redirect, not a blank page
  '/bookshelf', '/dashboard', '/reading-stats', '/notifications', '/messages', '/settings', '/admin',
]

const sleep = ms => new Promise(r => setTimeout(r, ms))
let pass = 0, fail = 0
const rows = []

for (const route of routes) {
  const errors = []
  const vc = new VirtualConsole()
  vc.on('jsdomError', e => { if (!/Not implemented/.test(String(e.message))) errors.push(String(e.message)) })
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')))

  const dom = new JSDOM(html, { url: 'http://localhost' + route, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc })
  const w = dom.window
  w.scrollTo = () => {}
  w.matchMedia = q => ({ matches: false, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })
  w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} }
  w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
  w.confirm = () => true
  try {
    w.eval(bundle)
  } catch (e) { errors.push('eval: ' + e.message) }
  await sleep(900)
  const root = w.document.getElementById('root')
  const text = (root?.textContent || '').replace(/\s+/g, ' ').trim()
  const links = root ? root.querySelectorAll('a[href]').length : 0
  const ok = text.length > 120 && errors.length === 0
  if (ok) pass++; else fail++
  rows.push({ route, chars: text.length, links, ok, snippet: text.slice(0, 70), errors: errors.slice(0, 2) })
  w.close()
}

for (const r of rows) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.route.padEnd(26)} chars=${String(r.chars).padStart(5)} links=${String(r.links).padStart(3)}  ${r.snippet}`)
if (fail) for (const r of rows.filter(r => !r.ok)) console.log('  ! ' + r.route + ' :: ' + JSON.stringify(r.errors))
console.log(`\nRESULT: ${pass} passed, ${fail} failed, ${routes.length} routes`)

const md = `# Smoke test\n\nRun: \`node smoke.mjs\` against a jsdom-executed build of the app (all routes mounted, text and links counted).\n\n| Result | Route | chars | links |\n| --- | --- | --- | --- |\n` +
  rows.map(r => `| ${r.ok ? 'pass' : 'FAIL'} | \`${r.route}\` | ${r.chars} | ${r.links} |`).join('\n') +
  `\n\n**${pass} passed, ${fail} failed, of ${routes.length} routes.**\n`
fs.writeFileSync('docs/SMOKE.md', md)
process.exit(fail ? 1 : 0)
