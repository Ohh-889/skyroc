import type { PluginOption } from 'vite';

/**
 * Icon options accepted independently by UnoCSS, unplugin-icons and the auto-import resolver.
 *
 * UnoCSS、unplugin-icons 和自动导入解析器各自接收这组图标选项。
 */
export interface AdminViteIconOptions {
  /** Local collection name, derived from `localIconPrefix` by default. 本地图标集名称，默认从 `localIconPrefix` 推导。 */
  collectionName?: string;

  /** Prefix for icon classes and component imports. 图标类名和组件自动导入使用的前缀。 */
  iconPrefix?: string;

  /** Directory containing local SVG files. 存放本地 SVG 图标的目录。 */
  localIconPath?: string;

  /** Prefix for SVG symbol IDs and the default collection name. 用于生成 SVG 符号 ID 和默认图标集名称的前缀。 */
  localIconPrefix?: string;

  /** Size multiplier for generated icons. 生成图标时使用的缩放倍数。 */
  scale?: number;

  /** Transform local SVG markup before generating CSS or components. 在生成 CSS 或组件前处理本地 SVG 源码。 */
  transformSvg?: (svg: string) => string;
}

/** Insertion points for custom Vite plugins. 自定义 Vite 插件的插入位置。 */
export interface AdminVitePluginAppendOptions {
  /** Plugins listed after the built-in plugins. 追加到内置插件之后的插件。 */
  appendPlugins?: PluginOption[];

  /** Plugins listed before the built-in plugins. 插入到内置插件之前的插件。 */
  prependPlugins?: PluginOption[];
}

/**
 * Pass options or `false` to disable a preset. For `buildTime`, `false` selects the default format and time zone.
 *
 * 传入配置对象或用 `false` 关闭预设。`buildTime` 是例外，设为 `false` 时使用默认格式和时区。
 */
export type MaybePluginConfig<T> = false | T;
