# godsenal.com verification map

Read this index before driving the site, then use the matching feature file as the recipe.

## Baseline preconditions
- `npm run build` from this checkout, served by `.claude/skills/verify-blog/scripts/serve.mjs` on a port this run owns (4397 by default); `.claude/skills/verify-blog/scripts/doctor.sh 4397` passes.
- Content is the 38 posts in `src/content/post/`; no seed step.
- Never drive a server or ego-browser task space this run did not start (another bot checks the design on 4391).

## Driving conventions
- Every browser step goes through `.claude/skills/verify-blog/scripts/ego.sh` (fresh `verify-blog-*` space on Profile 1, finished afterwards).
- Handles: `#theme-button`, `#menu-button`, `#menu`, `#search-button`, `#search-dialog`, `#search-input`, `#search-results`, `#search-empty`, `#search-error`, `#search-retry`, `.toc.side`, `.stamp a.num`. Routes over coordinates.
- Theme state is `localStorage.theme` + `html[data-theme]`; set it on `/` before visiting a page.

## Proof
- Sweep JSON and behave PASS/FAIL lines name the page, width and theme.
- Screenshots: `shots.mjs` before and after, then `diff-shots.py`; attach the `-diff.png` of every changed shot.
- An unreachable step is reported with the command tried, never as verified through another path.

## Features
- [Post page](./post-page.md) — reading a post: content types, TOC, year link, prev/next.
- [Theme](./theme.md) — light/dark button, stored choice, across navigation.
- [Navigation and menu](./navigation-menu.md) — header links, mobile menu, ClientRouter swaps.
- [Search](./search.md) — dialog, results, empty, index failure.
- [List pages](./list-pages.md) — home and /blog/ by year, tags, categories, about, 404, redirects.
