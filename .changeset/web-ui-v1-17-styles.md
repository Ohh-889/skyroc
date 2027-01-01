---
'@skyroc/web-ui': patch
---

Bundlers now retain CSS imports during tree shaking. `@skyroc/web-ui/tailwind.css` scans compiled JavaScript as well as TypeScript, so Tailwind can find the classes used by the installed package. <!-- zh-CN: 构建工具在移除未使用的代码时会保留 CSS 导入。`@skyroc/web-ui/tailwind.css` 除 TypeScript 外也扫描编译后的 JavaScript，避免通过 npm 安装后缺少组件样式。 -->
