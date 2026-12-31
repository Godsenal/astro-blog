import { defineConfig } from "astro/config";
// @ts-ignore
import codeTitlePlugin from "remark-code-titles";
import { rehypeHeadingIds, unified } from "@astrojs/markdown-remark";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import { customPlugin } from "./customRemarkPlugin";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { pagefindIntegration } from "./pagefindIntegration";
import { rehypeDemoteHeadings, rehypeWrapTables } from "./rehypePlugins";

// https://astro.build/config
export default defineConfig({
  site: "https://godsenal.com",
  // 7의 기본값("jsx")은 태그 사이 공백을 지워 글자가 붙는다.
  compressHTML: true,
  prefetch: { prefetchAll: true },
  integrations: [
    // /blog/ 는 홈과 같은 목록이라 사이트맵에는 홈만 둔다.
    sitemap({ filter: (page) => new URL(page).pathname !== "/blog/" }),
    pagefindIntegration(),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // 정하지 않으면 최신 브라우저만 보고 -webkit-backdrop-filter 같은 접두사를 지운다.
      cssTarget: ["chrome111", "edge111", "firefox128", "safari16.4", "ios16.4"],
    },
  },
  markdown: {
    processor: unified({
      remarkPlugins: [codeTitlePlugin, customPlugin],
      // https://docs.astro.build/en/guides/markdown-content/#heading-ids-and-plugins
      rehypePlugins: [
        rehypeHeadingIds,
        rehypeDemoteHeadings,
        [rehypeAutolinkHeadings, { behavior: "wrap" }],
        rehypeWrapTables,
      ],
    }),
    shikiConfig: {
      themes: { light: "github-light-high-contrast", dark: "github-dark" },
      defaultColor: false,
      wrap: false,
    },
  },
});
