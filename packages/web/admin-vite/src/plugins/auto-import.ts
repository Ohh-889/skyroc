import AutoImport from 'unplugin-auto-import/vite';
import IconsResolver from 'unplugin-icons/resolver';

import type { AdminViteIconOptions } from '../types.ts';
import { resolveAdminIconOptions } from './icon-utils.ts';

type AutoImportOptions = NonNullable<Parameters<typeof AutoImport>[0]>;

/** Admin-specific component resolvers. 管理端的组件解析器选项。 */
export interface SetupAdminAutoImportAdminOptions extends AdminViteIconOptions {
  /** Auto-import `A`-prefixed Ant Design components by default. 默认自动导入 `AButton` 等带 A 前缀的 Ant Design 组件。 */
  antd?: boolean;
}

/** Native auto-import options plus the admin resolvers. 自动导入插件的原生选项及管理端解析器配置。 */
export type SetupAdminAutoImportOptions = AutoImportOptions & SetupAdminAutoImportAdminOptions;

/** Options before `setupAdminAutoImport` applies defaults. `setupAdminAutoImport` 补齐默认值前接收的配置。 */
export type ResolvedSetupAdminAutoImportOptions = SetupAdminAutoImportOptions;

// Keep preset-only keys out of the options passed to unplugin-auto-import.
// 这些选项只供管理端预设使用，不传给 unplugin-auto-import。
const ADMIN_AUTO_IMPORT_OPTION_KEYS = new Set([
  'antd',
  'collectionName',
  'iconPrefix',
  'localIconPath',
  'localIconPrefix',
  'scale',
  'transformSvg'
]);

// TanStack Router adds a query string to split modules. TanStack Router 拆分模块时会在路径后附加查询参数。
const TSR_SPLIT_RE = /\.[tj]sx?(\?.*)?$/;

/**
 * Configure automatic imports for common hooks and local components. Custom resolvers follow the built-in ones.
 *
 * 为常用 Hook 和本地组件配置自动导入。自定义解析器排在内置解析器之后。
 */
export function setupAdminAutoImport(options: ResolvedSetupAdminAutoImportOptions = {}): ReturnType<typeof AutoImport> {
  const autoImportOptions = createAutoImportOptions(options);
  const {
    dirs = ['src/components/**', 'src/config.ts'],
    dts = 'src/types/auto-imports.d.ts',
    imports = ['react', { from: 'react', imports: ['FC'], type: true }, 'react-i18next', 'ahooks'],
    include = [TSR_SPLIT_RE],
    resolvers = []
  } = autoImportOptions;
  const { antd = true } = options;

  const iconOptions = resolveAdminIconOptions(options);

  return AutoImport({
    ...autoImportOptions,
    dirs,
    dts,
    imports,
    include,
    resolvers: [
      ...(antd ? [autoImportAntd] : []),
      IconsResolver({
        componentPrefix: iconOptions.iconPrefix,
        customCollections: [iconOptions.collectionName],
        extension: 'tsx',
        prefix: iconOptions.iconPrefix
      }),
      ...normalizeResolvers(resolvers)
    ]
  });
}

/** Strip `A` only before an uppercase letter, as in `AButton` → `Button`. 仅当 A 后接大写字母时才移除前缀。 */
function autoImportAntd(componentName: string) {
  const pattern = /^A[A-Z]/;

  if (pattern.test(componentName)) {
    return { from: 'antd', name: componentName.slice(1) };
  }

  return null;
}

function normalizeResolvers(resolvers: AutoImportOptions['resolvers'] = []) {
  if (!Array.isArray(resolvers)) return [resolvers];

  return resolvers.flat();
}

function createAutoImportOptions(options: ResolvedSetupAdminAutoImportOptions): AutoImportOptions {
  return Object.fromEntries(
    Object.entries(options).filter(([key]) => !ADMIN_AUTO_IMPORT_OPTION_KEYS.has(key))
  ) as AutoImportOptions;
}
