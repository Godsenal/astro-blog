# List pages

Home and `/blog/` list every post grouped by year (`#y<year>` anchors). Tags, a tag, categories, a category, about and 404 share the list layout. Old URLs (`/blog/2/`, `/categories/development/`) redirect.

## Sub-features
- `list-years` year groups and their anchors.
- `list-taxonomy` tag and category pages, including a tag with a space (`/tags/functional programming/`).
- `list-404` unknown URL shows the 404 page with status 404 and noindex.
- `list-redirects` `_redirects` entries answer 301.

## How to get to it (user POV)
- Logo and `블로그` link, tag chips on posts, `태그`/`카테고리`/`소개` links, a mistyped URL, an old bookmarked URL.

## Driving it with ego-browser
Preconditions: doctor passes.

- **Every list page.** Sweep covers all of them plus `/no-such-page/` → `bad 0`.
- **Look.** Shots includes `/`, `/tags/`, `/tags/react/`, `/tags/functional programming/`, `/categories/`, `/categories/dev/`, `/about/`, `/no-such-page/`; diff against the base.
- **Redirects.** `curl -s -o /dev/null -w '%{http_code} %{redirect_url}' http://127.0.0.1:4397/blog/2` → `301 …/blog/`.
- **Links and anchors.** `npm run check:site` → `통과`.

## Gotchas
- Local `serve.mjs` imitates Cloudflare Pages; the real `_redirects` behaviour is only proven on a preview deploy.
