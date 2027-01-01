// Browser-safe entry, also used by the docs sites. Keep Node-only code out of it.
// 可在浏览器环境使用的入口，文档站也会引用，不要引入仅限 Node 的代码
export { renderComponent, type RenderOptions } from './render/component';
export * from './schema';
