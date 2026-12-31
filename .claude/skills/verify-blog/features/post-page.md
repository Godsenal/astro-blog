# Post page

A reader opens `/posts/<slug>/` and reads it on a phone or a desktop: title, date stamp, tags, the body with code, tables, images, embeds and quotes, a table of contents, links to the previous and next post, the author box and Disqus comments.

## Sub-features
- `post-content` every content type lays out without sideways scroll and stays readable in both themes.
- `post-toc` side TOC (desktop) jumps to the heading and highlights it; folded TOC on narrow screens.
- `post-year` the big year in the stamp opens `/#y<year>` on the list.
- `post-anchors` heading ids from published URLs stay (check:site baseline).

## How to get to it (user POV)
- Click a post title on `/`, `/blog/`, a tag or category page, or a search result.
- Prev/next links at the bottom of another post.
- A direct link from outside, including `#heading` anchors.

## Driving it with ego-browser
Preconditions: doctor passes.

- **All posts, all widths and themes.** Sweep → `bad 0`; contrast min ≥ 4.5.
- **Content types.** `node .claude/skills/verify-blog/scripts/pick-posts.mjs --table` → the post set; Shots + diff against the base → only intended changes.
- **TOC and year link.** Behave → `PASS TOC click lands the heading just below the header`, `PASS TOC marks the heading being read`, `PASS year link opens the list at that year`.
- **Anchors and links.** `npm run check:site` → `통과`.

## Gotchas
- JSFiddle/CodeSandbox embeds are blocked during runs; their inside is not ours to check.
- Posts whose body starts at `#` have every heading demoted one level by `rehypeDemoteHeadings`; a second h1 means that plugin stopped running.
- `.astro/` caching hides plugin changes; delete it before building.
