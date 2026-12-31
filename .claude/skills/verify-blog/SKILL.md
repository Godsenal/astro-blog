---
name: verify-blog
description: Verifies the godsenal.com Astro blog in a real browser (ego-browser) against a local build — every page at phone and desktop width in light and dark for contrast, sideways overflow, broken images, JS errors; the theme button, mobile menu, table of contents, year links and search by real clicks; screenshots of the few posts that hold every content type, diffed against the base branch. Use after any change to src/, public/, astro.config.ts or the markdown plugins, before gbase:go.
---

# verify-blog

Static checks run in CI (`npm run check`, `npm run build`, `npm run check:site`). This skill adds what only a browser sees. It never touches the live site or Cloudflare previews; it serves `dist/` locally.

All commands run from the repo root. `S=.claude/skills/verify-blog/scripts`. Evidence goes to `artifacts/verify/` (gitignored).

## Launch

```sh
npm run build && npm run check:site          # static gate first: build, URLs, anchors, links, images, one h1
mkdir -p artifacts/verify
node $S/serve.mjs 4397 dist > artifacts/verify/serve.log 2>&1 & echo $! > artifacts/verify/serve.pid
```

`serve.mjs` refuses a taken port instead of moving (unlike `astro preview`), applies `public/_redirects`, answers 404 with `404.html`. Port 4391 belongs to another bot's check; pick another free port if 4397 is taken and pass it everywhere. Rebuilding while it runs is fine: it reads `dist/` per request.

Usable when doctor passes. Teardown: see Cleanup.

## Doctor

`$S/doctor.sh 4397` — the port is owned by the `serve.mjs` whose pid is in `artifacts/verify/serve.pid`, `/` is byte-identical to `dist/index.html`, `_redirects` applies. Run before the first drive and after anything surprising. Never drive a server this run did not start.

ego-browser: read `$HOME/OpenBot/Shared/EGO-RULES.md` once. `ego.sh` makes a fresh task space `verify-blog-<time>-<pid>` on `Profile 1` per run and finishes it in a second round. GA, Disqus, JSFiddle and CodeSandbox are blocked so verification visits stay out of analytics.

## Drive

Each browser script runs through `$S/ego.sh <script> '<json args>'` (ego-browser passes no env or argv).

| Step | Command | Time (2026-12-31, loaded Mac) | Catches |
|---|---|---|---|
| Sweep | `$S/ego.sh $S/sweep.mjs '{"base":"http://127.0.0.1:4397","out":"'$PWD'/artifacts/verify/sweep.json"}'` | 87–255 s, 276 views | text below 4.5:1, page scrolls sideways (and which element), h1 ≠ 1, local image fails, JS error, stored theme not applied — on every page × 390/1440 × light/dark |
| Behave | `$S/ego.sh $S/behave.mjs '{"base":"http://127.0.0.1:4397","shots":"'$PWD'/artifacts/verify/behave"}'` | 12–18 s | theme button + stored value + survives ClientRouter navigation, TOC jump and highlight, year link, mobile menu (open, Escape, outside tap, link), search (results, empty, index failure + retry) |
| Shots | `$S/ego.sh $S/shots.mjs '{"base":"http://127.0.0.1:4397","out":"'$PWD'/artifacts/verify/shots-after","posts":'$(node $S/pick-posts.mjs)'}'` | ~20 s, 30 images | input for the diff |
| Diff | `python3 $S/diff-shots.py artifacts/verify/shots-before artifacts/verify/shots-after --out artifacts/verify/shots-diff` | ~4 s | lists only screenshots that changed; red marks the pixels |

Sweep exits 1 on any bad view; behave throws on any failed step; diff exits 1 when something changed (expected for a visual change — look at those images, nothing else).

`pick-posts.mjs` reads the built HTML and picks the fewest posts that together hold every content type (code, wide code, code titles, tables, local/remote images, GIFs, iframes, blockquotes, nested lists, demoted `#` headings, skipped heading levels, no headings, long titles, long unbroken words). `--table` prints each post's types. New post types are picked up on their own.

For the before set: check out the base commit in a separate worktree (never stash), build, serve it on another port, run Shots with `out` = `artifacts/verify/shots-before` and the same `posts` list, then kill that server.

`"mode":"lean"` on Sweep runs only 390-dark and 1440-light (about half the time) for quick loops while iterating. It missed a dark-only colour on the desktop-only side TOC; run the full sweep before shipping.

## Evidence

- `artifacts/verify/sweep.json`: one record per view (`p`, `w`, `theme`, `min` contrast, `low`, `over`, `wide`, `h1`, `skips`, `brokenImg`, `brokenRemoteImg`, `errors`).
- `artifacts/verify/behave/*.png` and the PASS/FAIL log.
- `artifacts/verify/shots-*/` and `shots-diff/*-diff.png`.

A sweep or behave PASS proves the measured property only. Layout that is wrong but neither overflows nor loses contrast (a missing border, a misplaced block) shows only in the shot diff.

Known and not design problems (do not report as regressions): `/assets/posts/image/post.gif` is missing in the post source; three cloudfront images return 403 (`brokenRemoteImg`); four posts skip heading levels in their source. `post.gif` is in `KNOWN` of `scripts/check-links.mjs` and `sweep.mjs`; the 403s and skips show in sweep's `brokenRemoteImg` and `skips`.

## Cleanup

```sh
kill $(cat artifacts/verify/serve.pid) && rm artifacts/verify/serve.pid   # only the server this run started; doctor checks this pid
```

`ego.sh` already finished its task space. Evidence under `artifacts/verify/` stays. If a script died mid-run, `ego-browser nodejs -e 'console.log((await listTaskSpaces()).map(s=>s.name))'` and finish any leftover `verify-blog-*` space with `(await useTaskSpace(name)).finish({keep:[]})`.

## Gotchas

- `.astro/` caches content. After changing a remark/rehype plugin or `customRemarkPlugin.ts`, `rm -rf .astro` before building or the old HTML comes back.
- Anchor jumps scroll smoothly; behave waits for scrolling to stop. A position read right after a click is wrong.
- macOS file names ignore case and the host does not; `check-links.mjs` compares against the file list, not `existsSync`.
- The CSS has several layers of overflow protection (Tailwind preflight `img{max-width:100%}`, `.prose > iframe{max-width:100%}`, Shiki's inline `overflow-x:auto` on `pre`, the `.tbl` scroll wrapper). A single deleted rule often changes nothing; check the diff before calling a sweep pass suspicious.

## Features

See [features/README.md](features/README.md).
