import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  experimental: {
    // TypeScript 7 has no JavaScript API, so Next has to type check through `tsc`.
    // TypeScript 7 不再提供 JavaScript API，需要让 Next 通过 `tsc` 做类型检查
    useTypeScriptCli: true
  }
};

initOpenNextCloudflareForDev();

export default withMDX(config);
