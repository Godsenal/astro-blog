# Search

The search button opens a full-screen dialog. Typing searches the Pagefind index built into `dist/pagefind/`; results come 10 at a time. No match shows a note with links; a failed index load shows an error with a retry button.

## Sub-features
- `search-results` a query lists posts.
- `search-empty` no match shows `#search-empty`.
- `search-error` blocked `/pagefind/` shows `#search-error`; retry after unblocking lists results.
- `search-close` Escape closes and returns focus to `#search-button`.

## How to get to it (user POV)
- Header `검색` button on every page.

## Driving it with ego-browser
Preconditions: doctor passes on a built site (the dev server has no index).

- **Results.** Behave → `PASS search finds posts`; screenshot `behave/search-results-desktop.png`.
- **Close.** Behave → `PASS Escape closes search and focuses the search button`.
- **Empty.** Behave → `PASS search with no match shows the empty note`.
- **Failure and retry.** Behave → `PASS search shows an error when the index cannot load`, `PASS retry after the index is back shows results`.

## Gotchas
- Wait for the expected end state of each query; leftover results from the previous query otherwise pass the wait.
- `check:site` already checks the index holds every post.
