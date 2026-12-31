const fs = await import("node:fs/promises");
const { base, out, posts = [] } = ARGS;
await fs.mkdir(out, { recursive: true });
const pages = ARGS.paths ?? ["/", "/tags/", "/tags/react/", "/tags/functional programming/", "/categories/", "/categories/dev/", "/about/", "/no-such-page/", ...posts];
const task = await createTaskSpace(SPACE, { profileId: "Profile 1" });
const page = task.page("p1");
await page.cdp("Network.enable");
await page.cdp("Network.setBlockedURLs", { urls: ["*googletagmanager*", "*google-analytics*", "*disqus*", "*jsfiddle*", "*codesandbox*"] });
const t0 = Date.now();
const files = [];
for (const [w, theme] of [[390, "dark"], [1440, "light"]]) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: w < 500 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 500 });
  await page.goto(base + "/");
  await page.evaluate((t) => localStorage.setItem("theme", t), theme);
  for (const p of pages) {
    await page.goto(base + encodeURI(p));
    await page.evaluate("document.fonts.ready.then(() => 1)");
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    const { data } = await page.cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(h, 12000), scale: 1 } });
    const name = `${(p.replace(/^\/|\/$/g, "").replace(/[\/ ]/g, "_") || "home").slice(0, 60)}-${w}-${theme}.png`;
    await fs.writeFile(`${out}/${name}`, Buffer.from(data, "base64"));
    files.push(name);
  }
}
console.log(`${files.length} screenshots in ${((Date.now() - t0) / 1000).toFixed(1)}s → ${out}`);
