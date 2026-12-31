// 빌드 결과(dist)가 지켜야 할 것을 검사한다.
//   node scripts/check-site.mjs          기준 목록과 비교. 사라진 주소나 제목 앵커가 있으면 실패
//   node scripts/check-site.mjs --write  기준 목록을 지금 빌드 결과로 다시 쓴다
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const baselinePath = join(root, "scripts", "site-baseline.json");

const GA_ID = "G-NE3EQNJ69F";
const DISQUS_EMBED = "https://godsenal-1.disqus.com/embed.js";
const THEME_READ = 'localStorage.getItem("theme")';

if (!existsSync(dist)) {
  console.error("dist 가 없습니다. npm run build 를 먼저 실행하세요.");
  process.exit(1);
}

const pages = Object.fromEntries(
  readdirSync(dist, { recursive: true })
    .map((file) => file.replaceAll("\\", "/").normalize("NFC"))
    .filter((file) => file === "index.html" || file.endsWith("/index.html"))
    .sort()
    .map((file) => [
      `/${file.slice(0, -"index.html".length)}`,
      readFileSync(join(dist, file), "utf8"),
    ])
);

const headingIds = (html) =>
  [...html.matchAll(/<h[1-6]\b[^>]*?\sid="([^"]*)"/g)].map((match) => match[1]);

const sitemap = [
  ...readFileSync(join(dist, "sitemap-0.xml"), "utf8").matchAll(
    /<loc>([^<]*)<\/loc>/g
  ),
]
  .map((match) => match[1])
  .sort();

const current = {
  sitemap,
  pages: Object.fromEntries(
    Object.entries(pages).map(([path, html]) => [path, headingIds(html)])
  ),
};

if (process.argv.includes("--write")) {
  writeFileSync(baselinePath, `${JSON.stringify(current, null, 2)}\n`);
  console.log(`기준 목록을 다시 썼습니다: ${Object.keys(pages).length}쪽`);
  process.exit(0);
}

const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
const problems = [];

for (const url of baseline.sitemap) {
  if (!sitemap.includes(url)) problems.push(`사이트맵에서 빠진 주소: ${url}`);
}

for (const [path, ids] of Object.entries(baseline.pages)) {
  if (!(path in current.pages)) {
    problems.push(`사라진 페이지: ${path}`);
    continue;
  }
  for (const id of ids) {
    if (!current.pages[path].includes(id)) {
      problems.push(`사라진 제목 앵커: ${path}#${id}`);
    }
  }
}

for (const [path, html] of Object.entries(pages)) {
  if (!html.includes(GA_ID)) problems.push(`GA 측정 ID 없음: ${path}`);
  if (!html.includes(THEME_READ)) problems.push(`테마 저장값 없음: ${path}`);
  if (path.startsWith("/posts/") && !html.includes(DISQUS_EMBED)) {
    problems.push(`Disqus 연결 없음: ${path}`);
  }
}

for (const [path, html] of Object.entries(pages)) {
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (!canonical || !sitemap.includes(canonical)) {
    problems.push(`canonical 이 사이트맵 주소와 다름: ${path} → ${canonical}`);
  }
}

const readDist = (file) => {
  const path = join(dist, file);
  if (existsSync(path)) return readFileSync(path, "utf8");
  problems.push(`파일 없음: ${file}`);
  return "";
};

const notFound = readDist("404.html");
if (!notFound.includes('content="noindex"')) {
  problems.push("404.html 에 noindex 가 없음");
}
if (!readDist("robots.txt").includes("/sitemap-index.xml")) {
  problems.push("robots.txt 에 사이트맵 주소가 없음");
}

const feedLinks = [
  ...readDist("rss.xml").matchAll(/<item>.*?<link>([^<]*)<\/link>/gs),
].map((match) => match[1]);
for (const url of sitemap.filter((url) => url.includes("/posts/"))) {
  if (!feedLinks.includes(url)) problems.push(`RSS 에 없는 글: ${url}`);
}

const searchIndex = JSON.parse(readDist("pagefind/pagefind-entry.json") || "{}");
const indexedPages = Object.values(searchIndex.languages ?? {}).reduce(
  (sum, language) => sum + language.page_count,
  0
);
const postCount = Object.keys(pages).filter((path) =>
  path.startsWith("/posts/")
).length;
if (indexedPages !== postCount) {
  problems.push(`검색 색인의 글 수가 다름: ${indexedPages} / ${postCount}`);
}

for (const html of [notFound, ...Object.values(pages)]) {
  for (const [, href] of html.matchAll(/<link rel="icon"[^>]*href="([^"]*)"/g)) {
    if (!existsSync(join(dist, href))) problems.push(`없는 favicon: ${href}`);
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n문제 ${problems.length}건`);
  process.exit(1);
}

const added = Object.keys(pages).filter((path) => !(path in baseline.pages));
console.log(
  `통과: ${Object.keys(pages).length}쪽 (기준 ${Object.keys(baseline.pages).length}쪽, 새 페이지 ${added.length}쪽)`
);
