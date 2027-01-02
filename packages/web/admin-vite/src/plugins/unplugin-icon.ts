import { FileSystemIconLoader } from 'unplugin-icons/loaders';
import Icons from 'unplugin-icons/vite';
import type { PluginOption } from 'vite';
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons';

import type { AdminViteIconOptions } from '../types.ts';
import { resolveAdminIconOptions } from './icon-utils.ts';

/** Options for the SVG sprite and React icons. SVG 雪碧图和 React 图标组件的配置。 */
export interface SetupAdminUnpluginIconOptions extends AdminViteIconOptions {
  /** DOM ID of the SVG sprite container. SVG 雪碧图容器的 DOM ID。 */
  customDomId?: string;

  /** Default CSS class for generated components. 生成的图标组件使用的默认类名。 */
  defaultClass?: string;

  /** Insert the sprite at the start or end of `<body>`. 将雪碧图插入 `<body>` 的开头或末尾。 */
  inject?: 'body-first' | 'body-last';
}

/** Options before `setupAdminUnpluginIcon` applies defaults. `setupAdminUnpluginIcon` 补齐默认值前接收的配置。 */
export type ResolvedSetupAdminUnpluginIconOptions = SetupAdminUnpluginIconOptions;

/** Use one SVG directory for sprite symbols and React components. 使用同一 SVG 目录生成雪碧图符号和 React 组件。 */
export function setupAdminUnpluginIcon(options: ResolvedSetupAdminUnpluginIconOptions = {}): PluginOption[] {
  const { customDomId = '__SVG_ICON_LOCAL__', defaultClass = 'inline-block', inject = 'body-last' } = options;
  const iconOptions = resolveAdminIconOptions(options);

  return [
    createSvgIconsPlugin({
      customDomId,
      iconDirs: [iconOptions.localIconPath],
      inject,
      symbolId: `${iconOptions.localIconPrefix}-[dir]-[name]`
    }),
    Icons({
      compiler: 'jsx',
      customCollections: {
        [iconOptions.collectionName]: FileSystemIconLoader(iconOptions.localIconPath, iconOptions.transformSvg)
      },
      defaultClass,
      jsx: 'react',
      scale: iconOptions.scale
    })
  ];
}
