# Smoke test

Run: `node smoke.mjs` against a jsdom-executed build of the app (all routes mounted, text and links counted).

| Result | Route | chars | links |
| --- | --- | --- | --- |
| pass | `/` | 3170 | 55 |
| pass | `/library` | 1649 | 39 |
| pass | `/book/b_meditations` | 875 | 31 |
| pass | `/discovery` | 1131 | 48 |
| pass | `/genres` | 758 | 35 |
| pass | `/genres/philosophy` | 550 | 36 |
| pass | `/authors` | 1094 | 39 |
| pass | `/map` | 1112 | 33 |
| pass | `/social` | 1497 | 48 |
| pass | `/activity` | 1497 | 48 |
| pass | `/groups` | 888 | 37 |
| pass | `/groups/g1` | 846 | 33 |
| pass | `/reader/u_meera` | 729 | 33 |
| pass | `/articles` | 1047 | 31 |
| pass | `/quotes` | 917 | 31 |
| pass | `/stories` | 668 | 30 |
| pass | `/stories/s1` | 397 | 28 |
| pass | `/research-papers` | 1158 | 28 |
| pass | `/signin` | 599 | 29 |
| pass | `/signup` | 641 | 28 |
| pass | `/reset-password` | 481 | 28 |
| pass | `/feedback` | 507 | 27 |
| pass | `/about` | 1103 | 29 |
| pass | `/help-center` | 1070 | 27 |
| pass | `/privacy` | 1032 | 27 |
| pass | `/cookies` | 630 | 27 |
| pass | `/community-guidelines` | 765 | 27 |
| pass | `/open-source-licenses` | 703 | 27 |
| pass | `/dmca` | 642 | 27 |
| pass | `/scientists` | 836 | 33 |
| pass | `/social-activists` | 632 | 31 |
| pass | `/freedom-fighters` | 644 | 31 |
| pass | `/life-stories` | 639 | 31 |
| pass | `/community-stories` | 556 | 29 |
| pass | `/from-page-to-screen` | 561 | 29 |
| pass | `/events` | 518 | 29 |
| pass | `/publishers` | 528 | 29 |
| pass | `/news` | 572 | 29 |
| pass | `/blog` | 572 | 29 |
| pass | `/nope-404` | 478 | 28 |
| pass | `/bookshelf` | 599 | 29 |
| pass | `/dashboard` | 599 | 29 |
| pass | `/reading-stats` | 599 | 29 |
| pass | `/notifications` | 599 | 29 |
| pass | `/messages` | 599 | 29 |
| pass | `/settings` | 599 | 29 |
| pass | `/admin` | 599 | 29 |

**47 passed, 0 failed, of 47 routes.**
