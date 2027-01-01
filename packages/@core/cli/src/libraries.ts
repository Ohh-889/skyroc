export interface CssRequirement {
  /** Text that must appear in a project CSS file, without quotes. CSS 文件中必须出现的内容，不含引号 */
  directive: string;
  /** Only needed for this way of using the library. 只在该使用方式下需要 */
  install?: 'package' | 'source';
}

export interface LibraryEntry {
  /** CSS setup in the order it is written, checked by `doctor`. 按书写顺序排列的 CSS 配置，由 `doctor` 检查 */
  css: CssRequirement[];
  /** Value of `--lib`. `--lib` 的取值 */
  name: string;
  /** Exports that belong to no component, so the data does not list them. 不属于任何组件、数据中未列出的导出 */
  otherExports?: string[];
  /** Npm package name. npm 包名 */
  package: string;
  /** Packages and the major versions the library needs. 组件库要求的包及主版本 */
  peers: Record<string, number>;
  /**
   * A dependency that the shadcn CLI adds with the copied source. Without the package itself, it means the project uses
   * copied source.
   *
   * Shadcn CLI 拷贝源码时会带上的依赖。没有安装组件库本身却有它，说明项目使用的是拷贝的源码。
   */
  sourceMarker?: string;
}

/** Add a library here once it publishes `dist/ai/components.json`. 组件库发布 `dist/ai/components.json` 后在此登记 */
export const LIBRARIES: LibraryEntry[] = [
  {
    name: 'web-ui',
    otherExports: ['cn'],
    package: '@skyroc/web-ui',
    peers: { react: 19, 'react-dom': 19, tailwindcss: 4, '@skyroc/tailwind-plugin': 1 },
    css: [
      { directive: '@import tailwindcss' },
      { directive: '@import @skyroc/web-ui/tailwind.css', install: 'package' },
      { directive: '@import tw-animate-css', install: 'source' },
      { directive: '@plugin @skyroc/tailwind-plugin' }
    ],
    sourceMarker: '@skyroc/tailwind-plugin'
  }
];

/**
 * Where the data is read from when the project does not have the package. `{package}` and `{version}` are replaced.
 *
 * 项目没有安装组件库时的数据地址，`{package}` 和 `{version}` 会被替换。
 */
export const PUBLISHED_DATA_URL = 'https://cdn.jsdelivr.net/npm/{package}@{version}/dist/ai/components.json';
