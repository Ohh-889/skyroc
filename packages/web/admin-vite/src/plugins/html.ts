import type { Plugin } from 'vite';

/** Build timestamp metadata for `index.html`. 写入 `index.html` 的构建时间元数据。 */
export interface SetupAdminHtmlPluginOptions {
  /** Formatted timestamp for the meta tag's `content` attribute. 写入 meta 标签 `content` 属性的构建时间字符串。 */
  buildTime: string;

  /** Meta tag name, defaulting to `buildTime`. meta 标签的名称，默认为 `buildTime`。 */
  metaName?: string;
}

/** Insert a meta tag after `<head>` during builds only. 仅在构建时紧跟 `<head>` 插入 meta 标签。 */
export function setupAdminHtmlPlugin(options: SetupAdminHtmlPluginOptions): Plugin {
  const { buildTime, metaName = 'buildTime' } = options;

  return {
    apply: 'build',
    name: 'skyroc:admin-html',
    transformIndexHtml(html) {
      return html.replace('<head>', `<head>\n    <meta name="${metaName}" content="${buildTime}">`);
    }
  };
}
