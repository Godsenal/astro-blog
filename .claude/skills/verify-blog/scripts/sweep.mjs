const fs = await import("node:fs/promises");
const { base, out, mode = "full" } = ARGS;
const code = await fs.readFile(HERE + "/audit.js", "utf8");
const dist = HERE.replace(/\/\.claude\/skills\/verify-blog\/scripts$/, "/dist");
const paths = ARGS.paths ?? [
  ...(await fs.readdir(dist, { recursive: true }))
    .filter((f) => f.endsWith("index.html") && !f.startsWith("pagefind/"))
    .map((f) => "/" + f.normalize("NFC").slice(0, -"index.html".length))
    .sort(),
  "/no-such-page/",
];
const combos = mode === "full"
  ? [[1440, "light"], [1440, "dark"], [390, "light"], [390, "dark"]]
  : [[390, "dark"], [1440, "light"]];

const task = await createTaskSpace(SPACE, { profileId: "Profile 1" });
const page = task.page("p1");
await page.cdp("Network.enable");
await page.cdp("Network.setBlockedURLs", { urls: ["*googletagmanager*", "*google-analytics*", "*disqus*", "*jsfiddle*", "*codesandbox*"] });
await page.cdp("Page.addScriptToEvaluateOnNewDocument", {
  source: `window.__verifyErrors = [];
addEventListener("error", (e) => { const t = e.target; if (t && t !== window && (t.src || t.href)) __verifyErrors.push("load " + (t.src || t.href)); else __verifyErrors.push("js " + e.message); }, true);
addEventListener("unhandledrejection", (e) => __verifyErrors.push("js " + String(e.reason)));`,
});

const t0 = Date.now();
const results = [];
for (const [w, theme] of combos) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: w < 500 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 500 });
  await page.goto(base + "/");
  await page.evaluate((t) => localStorage.setItem("theme", t), theme);
  for (const p of paths) {
    let r;
    for (let attempt = 1; !r; attempt++) {
      try {
        await page.goto(base + encodeURI(p));
        await page.evaluate("document.fonts.ready.then(() => 1)");
        r = await page.evaluate(code);
      } catch (e) {
        if (attempt === 2) throw e;
        console.log(`retry ${p} ${w} ${theme}: ${e.message.split("\n")[0]}`);
      }
    }
    const actual = await page.evaluate(() => document.documentElement.dataset.theme);
    if (actual !== theme) r.errors.push(`theme is ${actual}, expected ${theme}`);
    results.push({ p, w, theme, ...r });
  }
}
const secs = ((Date.now() - t0) / 1000).toFixed(1);
await fs.mkdir((await import("node:path")).dirname(out), { recursive: true });
await fs.writeFile(out, JSON.stringify(results, null, 1));

const KNOWN = ["/assets/posts/image/post.gif"];
for (const r of results) {
  r.brokenImg = r.brokenImg.filter((u) => !KNOWN.includes(u));
  r.errors = r.errors.filter((e) => !KNOWN.some((u) => e.endsWith(u)));
}
const bad = results.filter((r) => r.over || r.low.length || (r.h1 !== 1 && r.p !== "/no-such-page/") || r.brokenImg.length || r.errors.length);
if (bad.length) process.exitCode = 1;
console.log(`views ${results.length} (${paths.length} pages × ${combos.length}) in ${secs}s, bad ${bad.length}, min contrast ${Math.min(...results.map((r) => r.min))}`);
for (const r of bad.slice(0, 40)) {
  const { p, w, theme, over, wide, low, h1, brokenImg, errors } = r;
  console.log("BAD", JSON.stringify({ p, w, theme, ...(over && { wide }), ...(low.length && { low }), ...(h1 !== 1 && { h1 }), ...(brokenImg.length && { brokenImg }), ...(errors.length && { errors }) }));
}
const remote = [...new Set(results.flatMap((r) => r.brokenRemoteImg.map((u) => `${r.p} ${u}`)))];
if (remote.length) console.log("remote images not loading (content, not design):\n " + remote.join("\n "));
const skips = [...new Set(results.filter((r) => r.skips.length).map((r) => `${r.p} ${r.skips.join(",")}`))];
if (skips.length) console.log("heading skips (from post source):\n " + skips.join("\n "));
