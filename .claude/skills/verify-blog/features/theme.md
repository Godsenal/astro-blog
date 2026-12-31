# Theme

The reader switches between light and dark with the sun/moon button in the header. The choice is stored and applies on every later page, including pages swapped in by ClientRouter. Before the first click the system setting decides.

## Sub-features
- `theme-toggle` click switches `html[data-theme]`, stores `localStorage.theme`, sets `aria-pressed`.
- `theme-persist` the stored value applies before paint on a fresh load (no flash) and after in-site navigation.

## How to get to it (user POV)
- Header button `다크 모드` (`#theme-button`) on every page, phone and desktop.
- Keyboard: Tab to the button, Enter.

## Driving it with ego-browser
Preconditions: doctor passes; `localStorage.theme = "light"` set on `/`.

- **Toggle.** Behave → `PASS theme button switches to dark and stores it`.
- **Across navigation.** Behave → `PASS in-site link swaps the page without reload and keeps the theme`, `PASS theme button still works after navigation`.
- **Stored theme on load.** Sweep sets the theme on `/` then loads each page; any mismatch is reported as `theme is X, expected Y`.

## Gotchas
- The theme is stored only after a click (DESIGN.md rule); a fresh profile follows the OS.
- A renamed button id shows up as a JS error on every page in Sweep, not only as a behave failure.
