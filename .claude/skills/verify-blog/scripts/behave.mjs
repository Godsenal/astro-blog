const fs = await import("node:fs/promises");
const { base, shots, post = "/posts/web-push-사용해보기/" } = ARGS;
await fs.mkdir(shots, { recursive: true });
const task = await createTaskSpace(SPACE, { profileId: "Profile 1" });
const page = task.page("p1");
const fails = [];
const check = (name, ok, detail) => {
  console.log(ok ? "PASS" : "FAIL", name, detail === undefined ? "" : JSON.stringify(detail));
  if (!ok) fails.push(name);
};
const ev = (f, a) => (a === undefined ? page.evaluate(f) : page.evaluate(f, a));
const size = (w) => page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: w < 500 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 500 });
const settle = async () => {
  for (let last = -1, i = 0; i < 20; i++) {
    const y = await ev(() => scrollY);
    if (y === last) return;
    last = y;
    await new Promise((r) => setTimeout(r, 150));
  }
};
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` });
const block = (extra = []) => page.cdp("Network.setBlockedURLs", { urls: ["*googletagmanager*", "*google-analytics*", "*disqus*", "*jsfiddle*", "*codesandbox*", ...extra] });

try {
  await page.cdp("Network.enable");
  await block();
  await page.cdp("Page.addScriptToEvaluateOnNewDocument", {
    source: `window.__verifyErrors = []; addEventListener("error", (e) => { if (e.target === window || !e.target) __verifyErrors.push(e.message) }, true); addEventListener("unhandledrejection", (e) => __verifyErrors.push(String(e.reason)));`,
  });

  await size(1440);
  await page.goto(base + "/");
  await ev(() => localStorage.setItem("theme", "light"));
  await page.goto(base + "/");
  await page.click("#theme-button");
  const theme = () => ev(() => ({ t: document.documentElement.dataset.theme, s: localStorage.getItem("theme"), pressed: document.getElementById("theme-button").getAttribute("aria-pressed") }));
  const t1 = await theme();
  check("theme button switches to dark and stores it", t1.t === "dark" && t1.s === "dark" && t1.pressed === "true", t1);
  await ev(() => (window.__noReload = 1));
  await page.click('header a[href="/tags/"]');
  await page.waitForURL(/\/tags\/$/);
  await page.waitForFunction(() => document.querySelector("h1")?.textContent.includes("태그"), undefined, { timeout: 5000 }).catch(() => {});
  const nav = await ev(() => ({ path: location.pathname, kept: window.__noReload === 1, t: document.documentElement.dataset.theme, pressed: document.getElementById("theme-button").getAttribute("aria-pressed") }));
  check("in-site link swaps the page without reload and keeps the theme", nav.kept && nav.t === "dark" && nav.pressed === "true", nav);
  await page.click("#theme-button");
  check("theme button still works after navigation", (await theme()).t === "light", await theme());

  await page.goto(base + encodeURI(post));
  const toc = await ev(() => [...document.querySelectorAll(".toc.side a")].map((a) => decodeURIComponent(a.hash)));
  check("post has a side table of contents", toc.length >= 3, toc.length);
  await page.click(".toc.side li:nth-child(3) a");
  await page.waitForFunction((h) => decodeURIComponent(location.hash) === h, toc[2], { timeout: 3000 }).catch(() => {});
  await settle();
  const jump = await ev((h) => {
    const el = document.getElementById(h.slice(1));
    return { hash: decodeURIComponent(location.hash), top: el && Math.round(el.getBoundingClientRect().top), current: decodeURIComponent(document.querySelector(".toc.side a[aria-current]")?.hash ?? "") };
  }, toc[2]);
  check("TOC click lands the heading just below the header", jump.hash === toc[2] && jump.top > 40 && jump.top < 160, jump);
  check("TOC marks the heading being read", jump.current === toc[2], jump);
  await shot("post-toc-desktop");
  const year = await ev(() => document.querySelector(".stamp a.num").getAttribute("href"));
  await page.click(".stamp a.num");
  await page.waitForURL(/\/#y\d{4}$/);
  await page.waitForFunction(() => { const el = document.getElementById(location.hash.slice(1)); return el && el.getBoundingClientRect().top < 200; }, undefined, { timeout: 5000 }).catch(() => {});
  await settle();
  const yr = await ev(() => { const el = document.getElementById(location.hash.slice(1)); return { hash: location.hash, top: el && Math.round(el.getBoundingClientRect().top) }; });
  check("year link opens the list at that year", yr.hash === year.slice(1) && yr.top !== null && yr.top < 200, yr);

  await size(390);
  await page.goto(base + "/");
  const menu = () => ev(() => ({ expanded: document.getElementById("menu-button").getAttribute("aria-expanded"), visible: document.getElementById("menu").checkVisibility(), focus: document.activeElement?.id || document.activeElement?.tagName }));
  check("menu is closed at first on a phone", (await menu()).visible === false, await menu());
  await page.click("#menu-button");
  check("menu button opens the menu", (await menu()).visible && (await menu()).expanded === "true", await menu());
  await shot("menu-open-mobile");
  await page.keyboard.press("Escape");
  check("Escape closes the menu and focuses the button", (await menu()).visible === false && (await menu()).focus === "menu-button", await menu());
  await page.click("#menu-button");
  const spot = await ev(() => { const r = document.querySelector("main h1, main h2").getBoundingClientRect(); return { x: Math.round(r.left + 4), y: Math.round(r.top + r.height / 2) }; });
  await page.mouse.click(spot.x, spot.y);
  check("tap outside closes the menu", (await menu()).visible === false, await menu());
  await page.click("#menu-button");
  await page.click('#menu a[href="/categories/"]');
  await page.waitForURL(/\/categories\/$/);
  check("menu link navigates and the menu is closed after", (await menu()).visible === false, await menu());

  const openSearch = async (q, expect) => {
    await page.click("#search-button");
    await page.waitForFunction(() => document.getElementById("search-dialog").open, undefined, { timeout: 3000 });
    await page.fill("#search-input", q);
    await page.waitForFunction((x) => (x === "hits" ? document.querySelector("#search-results a") : !document.getElementById(`search-${x}`).hidden), expect, { timeout: 15000 }).catch(() => {});
    return ev(() => ({ hits: document.querySelectorAll("#search-results a").length, empty: !document.getElementById("search-empty").hidden, error: !document.getElementById("search-error").hidden }));
  };
  await size(1440);
  await page.goto(base + "/");
  const found = await openSearch("redux", "hits");
  check("search finds posts", found.hits > 0 && !found.error, found);
  await shot("search-results-desktop");
  await page.keyboard.press("Escape");
  const closed = await ev(() => ({ open: document.getElementById("search-dialog").open, focus: document.activeElement?.id }));
  check("Escape closes search and focuses the search button", !closed.open && closed.focus === "search-button", closed);
  const none = await openSearch("zzzqqq", "empty");
  check("search with no match shows the empty note", none.empty && none.hits === 0, none);
  await page.keyboard.press("Escape");

  await page.goto(base + "/");
  await block(["*pagefind*"]);
  const failed = await openSearch("redux", "error");
  check("search shows an error when the index cannot load", failed.error && failed.hits === 0, failed);
  await block();
  await page.click("#search-retry");
  await page.waitForFunction(() => document.querySelector("#search-results a"), undefined, { timeout: 15000 }).catch(() => {});
  check("retry after the index is back shows results", (await ev(() => document.querySelectorAll("#search-results a").length)) > 0);

  const errors = await ev(() => window.__verifyErrors);
  check("no JS errors on the last page", errors.length === 0, errors);
} catch (e) {
  check("script ran to the end", false, e.message);
}
console.log(fails.length ? `behave: ${fails.length} failed` : "behave: all passed");
if (fails.length) throw new Error("behave failed: " + fails.join("; "));
