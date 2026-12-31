import { render, type CollectionEntry } from "astro:content";

// 컬렉션이 주는 순서는 보장되지 않으므로, 순위가 같은 항목은 글자순으로 고정한다.
const compareText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export const getSortedPost = (posts: CollectionEntry<"post">[]) => {
  return [...posts].sort(
    (a, b) =>
      new Date(b.data.date).getTime() - new Date(a.data.date).getTime() ||
      compareText(a.id, b.id)
  );
};

const getSortedCountList = (key: string[]) => {
  return Object.entries(
    key.reduce(
      (acc, item) => ({
        ...acc,
        [item]: (acc[item] ?? 0) + 1,
      }),
      {} as Record<string, number>
    )
  ).sort((a, b) => b[1] - a[1] || compareText(a[0], b[0]));
};

export const getAllTagsWithCount = (posts: CollectionEntry<"post">[]) => {
  return getSortedCountList(posts.map((v) => v.data.tags || []).flat());
};

export const getAllCategoriesWithCount = (posts: CollectionEntry<"post">[]) => {
  return getSortedCountList(posts.map((v) => v.data.categories || []).flat());
};

export const getPostsWithMatters = (posts: CollectionEntry<"post">[]) => {
  return Promise.all(
    posts.map(async (v) => ({
      ...v,
      frontMatter: (await render(v)).remarkPluginFrontmatter as Record<
        string,
        any
      > & { minutesRead: number; excerpt: string; lead: string },
    }))
  );
};

// new Date("2020-04-16")는 UTC 자정으로 읽혀 시간대에 따라 날짜가 하루 밀리므로 글자로 나눈다.
export const parseDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day };
};
