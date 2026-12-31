import rss from "@astrojs/rss";
import { SITE } from "@constants/config";
import { getPostsWithMatters, getSortedPost } from "@utils/post";
import type { APIContext } from "astro";
import { getCollection } from "astro:content";

export async function GET({ site }: APIContext) {
  const posts = await getPostsWithMatters(
    getSortedPost(await getCollection("post"))
  );

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: site!,
    items: posts.map((post) => ({
      title: post.data.title,
      link: `/posts/${post.slug}/`,
      pubDate: new Date(post.data.date),
      description: post.frontMatter.excerpt,
      categories: post.data.tags,
    })),
    customData: "<language>ko</language>",
  });
}
