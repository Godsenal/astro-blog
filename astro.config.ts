import { defineConfig } from "astro/config";
// @ts-ignore
import codeTitlePlugin from "remark-code-titles";
import { rehypeHeadingIds, unified } from "@astrojs/markdown-remark";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import { customPlugin } from "./customRemarkPlugin";
import sitemap from "@astrojs/sitemap";
import { pagefindIntegration } from "./pagefindIntegration";

// https://astro.build/config
export default defineConfig({
  site: "https://godsenal.com",
  // 7의 기본값("jsx")은 태그 사이 공백을 지워 글자가 붙는다.
  compressHTML: true,
  prefetch: { prefetchAll: true },
  integrations: [sitemap(), pagefindIntegration()],
  markdown: {
    processor: unified({
      remarkPlugins: [codeTitlePlugin, customPlugin],
      // https://docs.astro.build/en/guides/markdown-content/#heading-ids-and-plugins
      rehypePlugins: [
        rehypeHeadingIds,
        [
          rehypeAutolinkHeadings,
          { properties: { className: ["heading-link"] } },
        ],
      ],
    }),
    shikiConfig: {
      theme: "one-dark-pro",
      wrap: true,
    },
  },
});
