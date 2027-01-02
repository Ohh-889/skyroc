import { FileSystemIconLoader } from '@iconify/utils/lib/loader/node-loaders';
import { presetIcons } from '@unocss/preset-icons';
import unocss from '@unocss/vite';

import type { AdminViteIconOptions } from '../types.ts';
import { resolveAdminIconOptions } from './icon-utils.ts';

/** UnoCSS icon preset options. UnoCSS 图标预设选项。 */
export interface SetupAdminUnocssOptions extends AdminViteIconOptions {
  /** CSS declarations added to icon classes. 为图标类添加的 CSS 声明。 */
  extraProperties?: Record<string, string>;

  /** Warn in the terminal when an icon is missing. 找不到图标时是否在终端输出警告。 */
  warn?: boolean;
}

/** Options before `setupAdminUnocss` applies defaults. `setupAdminUnocss` 补齐默认值前接收的配置。 */
export type ResolvedSetupAdminUnocssOptions = SetupAdminUnocssOptions;

/** Register local SVGs as a UnoCSS icon collection. 将本地 SVG 注册为 UnoCSS 图标集。 */
export function setupAdminUnocss(options: ResolvedSetupAdminUnocssOptions = {}) {
  const { extraProperties = { display: 'inline-block' }, warn = true } = options;
  const iconOptions = resolveAdminIconOptions(options);

  return unocss({
    presets: [
      presetIcons({
        collections: {
          [iconOptions.collectionName]: FileSystemIconLoader(iconOptions.localIconPath, iconOptions.transformSvg)
        },
        extraProperties,
        prefix: `${iconOptions.iconPrefix}-`,
        scale: iconOptions.scale,
        warn
      })
    ]
  });
}
