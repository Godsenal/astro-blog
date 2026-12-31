(async () => {
  const parse = (c) => {
    const m = c.match(/[\d.]+/g).map(Number);
    return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const bgOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c.a > 0.5) return c;
    }
    return parse(getComputedStyle(document.documentElement).backgroundColor);
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const name = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""}`;

  const low = [];
  let min = 99;
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (seen.has(el)) continue;
    seen.add(el);
    if (el.closest("dialog:not([open]), [hidden], script, style, noscript, .sr-only")) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const v = ratio(parse(cs.color), bgOf(el));
    if (v < min) min = v;
    if (v < 4.5) low.push(`${v.toFixed(2)} ${name(el)} "${n.textContent.trim().slice(0, 30)}"`);
  }

  const vw = document.documentElement.clientWidth;
  const over = document.documentElement.scrollWidth > vw;
  const wide = [];
  if (over)
    for (const el of document.body.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1 && !el.parentElement?.closest("pre, .tbl")) wide.push(`${name(el)} ${Math.round(r.right)}`);
    }

  const hs = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => +h.tagName[1]);
  const skips = [];
  for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) skips.push(`h${hs[i - 1]}>h${hs[i]}`);

  const brokenImg = [];
  await Promise.all(
    [...document.images].map(async (img) => {
      const probe = new Image();
      probe.src = img.currentSrc || img.src;
      try {
        await Promise.race([probe.decode(), new Promise((_, no) => setTimeout(no, 5000))]);
      } catch {
        brokenImg.push(img.getAttribute("src"));
      }
    })
  );
  const local = (u) => u.startsWith("/") || u.startsWith(location.origin);

  return {
    min: +min.toFixed(2),
    low: low.slice(0, 5),
    over,
    scrollW: document.documentElement.scrollWidth,
    wide: wide.slice(0, 5),
    h1: hs.filter((h) => h === 1).length,
    skips: [...new Set(skips)],
    brokenImg: brokenImg.filter(local),
    brokenRemoteImg: brokenImg.filter((u) => !local(u)),
    errors: (window.__verifyErrors || []).filter((e) => !e.startsWith("load ") || local(e.slice(5))),
  };
})()
