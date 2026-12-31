import type { RehypePlugin } from "@astrojs/markdown-remark";

type Node = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

const HEADING = /^h([1-6])$/;

const walk = (node: Node, visit: (node: Node, parent: Node) => void) => {
  for (const child of node.children ?? []) {
    visit(child, node);
    walk(child, visit);
  }
};

// 화면의 h1은 글 제목 하나다. 본문에 # 제목이 있는 글은 제목을 전부 한 단계 내린다.
// rehypeHeadingIds 뒤에 돌아야 앵커 id가 그대로 남는다.
export const rehypeDemoteHeadings: RehypePlugin = () => (tree) => {
  const headings: Node[] = [];
  walk(tree as Node, (node) => {
    if (node.type === "element" && HEADING.test(node.tagName!)) {
      headings.push(node);
    }
  });
  if (!headings.some((node) => node.tagName === "h1")) return;
  for (const node of headings) {
    const depth = Number(node.tagName!.slice(1));
    node.tagName = `h${Math.min(depth + 1, 6)}`;
  }
};

export const rehypeWrapTables: RehypePlugin = () => (tree) => {
  walk(tree as Node, (node, parent) => {
    if (node.type !== "element" || node.tagName !== "table") return;
    const wrapper: Node = {
      type: "element",
      tagName: "div",
      properties: {
        className: "tbl",
        tabIndex: 0,
        role: "region",
        ariaLabel: "표",
      },
      children: [node],
    };
    parent.children![parent.children!.indexOf(node)] = wrapper;
  });
};
