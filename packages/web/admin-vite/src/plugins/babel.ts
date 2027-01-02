import { createRequire } from 'node:module';

import babel from '@rolldown/plugin-babel';
import { reactCompilerPreset } from '@vitejs/plugin-react';
import type jotaiPreset from 'jotai-babel/preset';

type BabelPluginOptions = NonNullable<Parameters<typeof babel>[0]>;
type ReactCompilerPresetOptions = NonNullable<Parameters<typeof reactCompilerPreset>[0]>;

const require = createRequire(import.meta.url);
const { default: jotaiBabelPreset } = require('jotai-babel/preset') as {
  default: typeof jotaiPreset;
};
// Treat atomWithPartial as an atom factory for debug labels and Fast Refresh.
// 将 atomWithPartial 识别为 atom 工厂，使其支持调试标签和热更新。
const JOTAI_PRESETS: NonNullable<BabelPluginOptions['presets']> = [
  [jotaiBabelPreset, { customAtomNames: ['atomWithPartial'] }]
];

/** Babel options for the admin preset. 管理端预设的 Babel 配置。 */
export interface SetupAdminBabelPluginOptions extends Omit<BabelPluginOptions, 'presets'> {
  /** Enable Jotai debug labels and Fast Refresh. 是否启用 Jotai 调试标签和热更新。 */
  jotai?: boolean;

  /** Presets listed between Jotai and React Compiler. 插入 Jotai 与 React Compiler 之间的额外预设。 */
  presets?: BabelPluginOptions['presets'];

  /** React Compiler options, or `false` to disable it. React Compiler 配置，设为 `false` 可关闭。 */
  reactCompiler?: false | ReactCompilerPresetOptions;
}

/** Set up Babel with Jotai and React Compiler by default. 配置 Babel，默认启用 Jotai 和 React Compiler。 */
export function setupAdminBabelPlugin(options: SetupAdminBabelPluginOptions = {}) {
  const { jotai = true, presets = [], reactCompiler, ...restOptions } = options;

  return babel({
    ...restOptions,
    presets: [
      ...(jotai ? JOTAI_PRESETS : []),
      ...presets,
      ...(reactCompiler === false ? [] : [reactCompilerPreset(reactCompiler)])
    ]
  });
}
