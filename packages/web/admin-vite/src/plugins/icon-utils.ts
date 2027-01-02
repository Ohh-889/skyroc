import path from 'node:path';
import process from 'node:process';

import type { AdminViteIconOptions } from '../types.ts';

/** Optional overrides for the shared icon defaults. 用于覆盖图标默认值的可选配置。 */
export type ResolveAdminIconOptions = AdminViteIconOptions;

/** Icon settings with all defaults applied. 补齐默认值后的图标配置。 */
export interface ResolvedAdminViteIconOptions {
  /** Collection name for local icons, normally `local`. 本地图标集名称，默认值为 `local`。 */
  collectionName: string;

  /** Prefix for icon classes and auto-imported components. 图标类名与自动导入组件的前缀。 */
  iconPrefix: string;

  /** Directory containing local SVG files. 本地 SVG 文件所在目录。 */
  localIconPath: string;

  /** Prefix for SVG symbol IDs and the basis for the collection name. SVG 符号 ID 的前缀，也用于推导图标集名称。 */
  localIconPrefix: string;

  /** Scale factor for generated icons. 生成图标时使用的缩放比例。 */
  scale: number;

  /** Transform SVG source when loading a local collection. 加载本地图标集时转换 SVG 源码。 */
  transformSvg: (svg: string) => string;
}

/**
 * Apply the same naming rules to UnoCSS, icon components and auto-imports. For example, `icon-local` yields `local`.
 *
 * 为 UnoCSS、图标组件和自动导入应用相同的命名规则。例如，前缀 `icon-local` 对应图标集 `local`。
 */
export function resolveAdminIconOptions(options: ResolveAdminIconOptions): ResolvedAdminViteIconOptions {
  const iconPrefix = options.iconPrefix ?? 'icon';
  const localIconPrefix = options.localIconPrefix ?? `${iconPrefix}-local`;

  return {
    collectionName: options.collectionName ?? localIconPrefix.replace(`${iconPrefix}-`, ''),
    iconPrefix,
    localIconPath: options.localIconPath ?? path.join(process.cwd(), 'src/assets/svg-icon'),
    localIconPrefix,
    scale: options.scale ?? 1,
    transformSvg: options.transformSvg ?? (svg => svg.replace(/^<svg\s/, '<svg width="1em" height="1em" '))
  };
}
