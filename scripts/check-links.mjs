import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const SITE = "https://godsenal.com";

if (!existsSync(dist)) {
  console.error("dist 가 없습니다. npm run build 를 먼저 실행하세요.");
  process.exit(1);
}

const files = new Set(
  readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      join(entry.parentPath, entry.name).slice(dist.length + 1).replaceAll("\\", "/").normalize("NFC")
    )
);
const htmlFiles = [...files]
  .filter((file) => file.endsWith(".html") && !file.startsWith("pagefind/"))
  .sort();

const redirects = new Set(
  readFileSync(join(dist, "_redirects"), "utf8")
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"))
    .map((line) => line.split(/\s+/)[0])
);

const ids = new Map();
const idsOf = (file) => {
  if (!ids.has(file)) {
    const html = readFileSync(join(dist, file), "utf8");
    ids.set(file, new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((m) => m[1])));
  }
  return ids.get(file);
};

// macOS 는 파일 이름의 대소문자를 가리지 않지만 배포 서버는 가린다. 그래서 existsSync 대신 목록에서 찾는다.
// 끝 슬래시 없는 폴더 주소는 호스트가 "폴더/"로 보내 준다.
const resolve = (path) => {
  const file = path.endsWith("/") ? `${path.slice(1)}index.html` : path.slice(1);
  if (files.has(file)) return file;
  const dir = `${path.slice(1)}/index.html`;
  return !path.endsWith("/") && files.has(dir) ? dir : null;
};

const KNOWN = new Set([
  "/posts/react-hooks-사용하기-react에-redux-바인딩-시키기/ → /posts/%EC%83%88%EB%A1%9C-%EB%8F%84%EC%9E%85%EB%90%A0-React-Hooks-%EC%95%8C%EC%95%84%EB%B3%B4%EA%B8%B0/",
  "/posts/react-hooks-사용하기-react에-redux-바인딩-시키기/ → /posts/%EC%83%88%EB%A1%9C-%EB%8F%84%EC%9E%85%EB%90%A0-React-Hooks-%EC%95%8C%EC%95%84%EB%B3%B4%EA%B8%B0",
  "/posts/react-intersection-observer를-사용하여-인피니트-스크롤-구현하기/ → %5Bhttps://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_AP%5D(https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)I",
  "/posts/첫-node-cli-만들어-보기-/ → /assets/posts/image/post.gif",
]);

const pageOf = (file) => (file === "index.html" ? "/" : `/${file.replace(/index\.html$/, "")}`);
const problems = [];

for (const file of htmlFiles) {
  const html = readFileSync(join(dist, file), "utf8");
  const page = pageOf(file);

  if (file !== "404.html") {
    const h1 = html.match(/<h1\b/g)?.length ?? 0;
    if (h1 !== 1) problems.push(`h1 이 ${h1}개: ${page}`);
  }

  const refs = [
    ...[...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/\ssrcset="([^"]*)"/g)].flatMap((m) =>
      m[1].split(",").map((part) => part.trim().split(/\s+/)[0])
    ),
  ];

  for (const raw of refs) {
    let ref = raw.replaceAll("&amp;", "&");
    if (ref.startsWith(SITE)) ref = ref.slice(SITE.length) || "/";
    if (!ref || /^[a-z][a-z0-9+.-]*:/i.test(ref) || ref.startsWith("//")) continue;

    const [pathPart, hash] = ref.split("#");
    let path, anchor;
    try {
      path = pathPart
        ? decodeURIComponent(new URL(pathPart.split("?")[0], `http://x${page}`).pathname).normalize("NFC")
        : page;
      anchor = hash && decodeURIComponent(hash);
    } catch {
      problems.push(`잘못된 주소: ${page} → ${raw}`);
      continue;
    }

    if (redirects.has(path)) continue;
    const target = resolve(path);
    if (!target) {
      if (!KNOWN.has(`${page} → ${raw}`)) problems.push(`없는 주소: ${page} → ${raw}`);
      continue;
    }
    if (hash && target.endsWith(".html") && !idsOf(target).has(anchor)) {
      problems.push(`없는 앵커: ${page} → ${raw}`);
    }
  }
}

if (problems.length > 0) {
  const unique = [...new Set(problems)];
  console.error(unique.join("\n"));
  console.error(`\n문제 ${unique.length}건`);
  process.exit(1);
}

console.log(`통과: HTML ${htmlFiles.length}개 (알려진 깨진 링크 ${KNOWN.size}개 제외)`);
