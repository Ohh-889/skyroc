import { isMarkdownPreferred, rewritePath } from 'fumadocs-core/negotiation';
import { NextRequest, NextResponse } from 'next/server';
import { docsContentRoute, docsRoute } from '@/lib/shared';

const { rewrite: rewriteDocs } = rewritePath(`${docsRoute}{/*path}`, `${docsContentRoute}{/*path}/content.md`);
const { rewrite: rewriteMdx } = rewritePath(`${docsRoute}{/*path}.mdx`, `${docsContentRoute}{/*path}/content.md`);
const { rewrite: rewriteMd } = rewritePath(`${docsRoute}{/*path}.md`, `${docsContentRoute}{/*path}/content.md`);

// Static files written by scripts/generate-ai-assets.mjs, and the content route itself.
// scripts/generate-ai-assets.mjs 生成的静态文件，以及内容路由自身
const STATIC_MARKDOWN = /^\/(?:design\.md$|\.well-known\/|llms\.mdx\/)|\/semantic\.md$/;

export default function middleware(request: NextRequest) {
  if (STATIC_MARKDOWN.test(request.nextUrl.pathname)) return NextResponse.next();

  const suffixPath = rewriteMdx(request.nextUrl.pathname) || rewriteMd(request.nextUrl.pathname);
  if (suffixPath) {
    return NextResponse.rewrite(new URL(suffixPath, request.nextUrl));
  }

  if (isMarkdownPreferred(request)) {
    const docsPath = rewriteDocs(request.nextUrl.pathname);

    if (docsPath) {
      return NextResponse.rewrite(new URL(docsPath, request.nextUrl));
    }
  }

  return NextResponse.next();
}
