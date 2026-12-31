import type { RemarkPlugin } from "@astrojs/markdown-remark";
import getReadingTime from "reading-time";
import { toString } from "mdast-util-to-string";

const EXCERPT_SEPARATOR = "<!--more-->";
const PRUNE_LENGTH = 140;

export const customPlugin: RemarkPlugin = () => {
  return async (tree, { data }) => {
    const plain = toString(tree);
    const readingTime = getReadingTime(plain);
    const splittedText = plain.split(EXCERPT_SEPARATOR)[0] || "";
    const excerpt =
      splittedText.length > PRUNE_LENGTH
        ? `${splittedText.slice(0, PRUNE_LENGTH)}...`
        : splittedText;

    // 홈의 최신 글은 첫 문단을 자르지 않고 보여 준다.
    const firstParagraph = tree.children.find((node) => node.type === "paragraph");
    const lead = (firstParagraph && toString(firstParagraph).trim()) || excerpt;

    data.astro!.frontmatter = {
      ...data.astro!.frontmatter,
      minutesRead: readingTime.minutes,
      excerpt: excerpt,
      lead,
    };
  };
};
