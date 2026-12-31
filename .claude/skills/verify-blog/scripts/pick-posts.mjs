#!/usr/bin/env node
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../..", import.meta.url));
const dist = join(root, "dist", "posts");
const src = join(root, "src", "content", "post");

const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "x");

const sourceH1 = new Set(
  readdirSync(src).flatMap((dir) => {
    let md;
    try {
      md = readFileSync(join(src, dir, "index.md"), "utf8");
    } catch {
      return [];
    }
    const prose = md.replace(/^```[\s\S]*?^```/gm, "");
    const slug = /^slug:\s*(.+)$/m.exec(md)?.[1];
    return /^# /m.test(prose) ? [(slug ?? dir).trim().toLowerCase().normalize("NFC")] : [];
  })
);

const posts = readdirSync(dist).map((slug) => {
  const html = readFileSync(join(dist, slug, "index.html"), "utf8");
  const prose = html.slice(html.indexOf('class="prose"'), html.indexOf('class="near"'));
  const title = strip(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? "");
  const codeLines = [...prose.matchAll(/<span class="line">([\s\S]*?)<\/span><\/span>/g)].map((m) => strip(m[1]).length);
  const text = strip(prose.replace(/<pre[\s\S]*?<\/pre>/g, ""));
  const longestWord = Math.max(0, ...text.split(/\s+/).map((w) => w.length));
  const levels = [...prose.matchAll(/<h([2-6])\b/g)].map((m) => +m[1]);
  const f = {
    code: prose.includes("<pre"),
    "code-wide(>80ch)": Math.max(0, ...codeLines) > 80,
    "code-title": prose.includes("remark-code-title"),
    table: prose.includes('class="tbl"'),
    "img-local": /<img[^>]+src="\//.test(prose),
    "img-remote": /<img[^>]+src="https?:/.test(prose),
    gif: /<img[^>]+src="[^"]+\.gif"/i.test(prose),
    picture: prose.includes("<picture"),
    iframe: prose.includes("<iframe"),
    blockquote: prose.includes("<blockquote"),
    "list-nested": /<li>(?:(?!<\/li>)[\s\S])*<(?:ul|ol)>/.test(prose),
    "heading-demoted(# in body)": sourceH1.has(slug.normalize("NFC")),
    "heading-skip": levels.some((l, i) => i > 0 && l > levels[i - 1] + 1),
    "no-headings(no toc)": levels.length === 0,
    "title-long(>45)": title.length > 45,
    "word-long(>40ch)": longestWord > 40,
  };
  return { path: `/posts/${slug}/`, size: html.length, features: Object.keys(f).filter((k) => f[k]) };
});

const uncovered = new Set(posts.flatMap((p) => p.features));
const pick = [];
while (uncovered.size) {
  const best = posts
    .map((p) => ({ p, gain: p.features.filter((x) => uncovered.has(x)).length }))
    .sort((a, b) => b.gain - a.gain || a.p.size - b.p.size)[0];
  pick.push(best.p);
  best.p.features.forEach((x) => uncovered.delete(x));
}

if (process.argv.includes("--table")) {
  for (const p of posts) console.log(decodeURIComponent(p.path).padEnd(60), p.features.join(", "));
  console.log("\npick:");
  for (const p of pick) console.log(" ", decodeURIComponent(p.path), "—", p.features.join(", "));
} else {
  console.log(JSON.stringify(pick.map((p) => p.path)));
}
