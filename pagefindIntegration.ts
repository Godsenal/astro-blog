import type { AstroIntegration } from "astro";
import { readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import * as pagefind from "pagefind";

// 배포 환경이 어떤 명령으로 빌드하든 색인이 빠지지 않도록 astro build 안에서 만든다.
export const pagefindIntegration = (): AstroIntegration => ({
  name: "pagefind",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      try {
        const { index, errors: createErrors } = await pagefind.createIndex();
        if (!index) throw new Error(createErrors.join("\n"));

        const added = await index.addDirectory({ path: fileURLToPath(dir) });
        if (added.errors.length > 0) throw new Error(added.errors.join("\n"));

        const written = await index.writeFiles({
          outputPath: fileURLToPath(new URL("pagefind", dir)),
        });
        if (written.errors.length > 0) {
          throw new Error(written.errors.join("\n"));
        }

        // Pagefind는 색인 조각을 못 받아도 오류 없이 결과 0개를 돌려준다.
        // 검색 화면이 둘을 구분할 수 있게 조각 목록을 남긴다. (Search.astro)
        const chunks = await readdir(new URL("pagefind/index/", dir));
        await writeFile(
          new URL("pagefind/index-chunks.json", dir),
          JSON.stringify(chunks.map((file) => `/pagefind/index/${file}`))
        );

        logger.info("search index created at `dist/pagefind`");
      } finally {
        await pagefind.close();
      }
    },
  },
});
