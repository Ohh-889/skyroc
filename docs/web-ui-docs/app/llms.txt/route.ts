import type { Folder, Node } from 'fumadocs-core/page-tree';
import { siteUrl } from '@/lib/shared';
import { getPublicMarkdownUrl, source } from '@/lib/source';

export const revalidate = false;

type DocsPage = (typeof source)['$inferPage'];

const SUMMARY = `# Skyroc Web UI

> 基于 Radix UI 和 Tailwind CSS 4 的 React 19 组件库。可以安装 npm 包 \`@skyroc/web-ui\`，也可以用 shadcn CLI 把源码拷进项目。

组件名与 shadcn/ui 相近，但 API 不同，写代码前请先读对应组件的文档。以下链接均为 Markdown。`;

const MUST_READ = ['getting-started', 'for-agents', 'usage-guides/component-decisions', 'theming'];

function toLink(page: DocsPage) {
  const { description, title } = page.data;

  return `- [${title}](${getPublicMarkdownUrl(page)})${description ? `: ${description}` : ''}`;
}

function toSection(title: string, links: string[]) {
  return `## ${title}\n\n${links.join('\n')}`;
}

function getFolderPages(folder: Folder): DocsPage[] {
  const nodes: Node[] = folder.index ? [folder.index, ...folder.children] : folder.children;
  const pages = nodes.flatMap(node => {
    if (node.type === 'folder') return getFolderPages(node);
    if (node.type !== 'page') return [];

    const page = source.getNodePage(node);

    return page ? [page] : [];
  });

  return [...new Set(pages)];
}

function getRootFolders() {
  return source.getPageTree().children.filter(node => node.type === 'folder');
}

export function GET() {
  const mustRead = MUST_READ.map(slug => {
    const page = source.getPage(['overview', ...slug.split('/')]);

    if (!page) throw new Error(`llms.txt: page "overview/${slug}" does not exist`);

    return page;
  });

  const guides: DocsPage[] = [];
  const components: string[] = [];

  for (const root of getRootFolders()) {
    const pages = getFolderPages(root);

    if (pages[0]?.slugs[0] === 'components') {
      for (const group of root.children) {
        if (group.type === 'folder') {
          components.push(toSection(`组件：${String(group.name)}`, getFolderPages(group).map(toLink)));
        }
      }
    } else {
      guides.push(...pages.filter(page => !mustRead.includes(page)));
    }
  }

  const content = [
    SUMMARY,
    toSection('必读', [
      ...mustRead.map(toLink),
      `- [DESIGN.md](${siteUrl}/design.md): 颜色、尺寸、变体层级与页面模式，生成界面前阅读`
    ]),
    ...components,
    toSection('指南', guides.map(toLink)),
    toSection('Optional', [`- [llms-full.txt](${siteUrl}/llms-full.txt): 全部文档合并成的单个文件，体积较大`])
  ].join('\n\n');

  return new Response(`${content}\n`);
}
