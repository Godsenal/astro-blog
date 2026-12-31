# Navigation and menu

Header links (블로그, 태그, 카테고리, 소개) move between pages without a full reload. Below 760px they sit behind a menu button.

## Sub-features
- `nav-swap` in-site links swap the page via ClientRouter.
- `menu-mobile` menu opens, closes on Escape (focus back to the button), on a tap outside, and after following a link.

## How to get to it (user POV)
- Header links on desktop; the `메뉴` button (`#menu-button`) on a phone.

## Driving it with ego-browser
Preconditions: doctor passes; 390px wide for the menu.

- **Swap.** Behave → `PASS in-site link swaps the page without reload and keeps the theme`.
- **Menu.** Behave → `PASS menu button opens the menu`, `PASS Escape closes the menu and focuses the button`, `PASS tap outside closes the menu`, `PASS menu link navigates and the menu is closed after`; screenshot `behave/menu-open-mobile.png`.

## Gotchas
- Tap outside on plain text, never on a link; a link under the tap navigates instead of just closing.
