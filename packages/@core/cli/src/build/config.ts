import type { InstallMethod, LibraryInfo, Locale, LocalizedText, TokenData } from '../schema';

/** Files relative to the library root, by language. 相对组件库根目录的文件，按语言区分 */
export type LocalizedFile = Partial<Record<Locale, string>>;

export interface GuideConfig {
  /** Falls back to the frontmatter of the file. 不填时取文件 frontmatter 中的描述 */
  description?: LocalizedText;
  file: LocalizedFile;
  name: string;
  /** Falls back to the frontmatter or the first heading. 不填时取 frontmatter 或一级标题 */
  title?: LocalizedText;
}

/** A module outside the `components` directory. 不在 `components` 目录下的模块 */
export interface ExtraComponentConfig {
  description: LocalizedText;
  /** Module directory, relative to the library root. 相对组件库根目录的模块目录 */
  dir: string;
  docsPath?: string;
  name: string;
  title: LocalizedText;
}

export interface BuildConfig {
  /** Directory with one folder per component. 每个组件一个文件夹的目录 */
  components: string;
  /** File with the `ConfigProvider` keys, used to check `configKey`. 定义 `ConfigProvider` 键名的文件，用于校验 `configKey` */
  configTypes?: string;
  /** Glob of demo files; the component name must be `{name}`. Demo 文件的 glob，组件名写作 `{name}` */
  demos?: string;
  description: LocalizedText;
  docs?: {
    /** Directory of component MDX pages, grouped by category folders. 组件 MDX 目录，按分类文件夹分组 */
    components: string;
    /** Path of component pages under `url`. 组件页在 `url` 下的路径 */
    path: string;
    url: string;
  };
  extras?: ExtraComponentConfig[];
  guides?: GuideConfig[];
  installs: InstallMethod[];
  /** Value of `--lib`. `--lib` 的取值 */
  name: string;
  /** Entry files by import path, in order of preference. 引入路径对应的入口文件，靠前的优先 */
  packageEntries: Record<string, string>;
  platform: LibraryInfo['platform'];
  /** Wrapper directory that reads `ConfigProvider` defaults. 读取 `ConfigProvider` 默认值的包装层目录 */
  presets?: string;
  tokens?: () => Promise<TokenData[]> | TokenData[];
}

export function defineConfig(config: BuildConfig) {
  return config;
}
