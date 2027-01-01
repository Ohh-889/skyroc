/**
 * Data format of `dist/ai/components.json`. Every UI library generates this file, and the CLI, the MCP server and the
 * docs sites read it.
 *
 * `dist/ai/components.json` 的数据格式。每个 UI 库各自生成，CLI、MCP 和文档站共同读取。
 */

/**
 * Bump on breaking changes, so the CLI can reject data it does not understand.
 *
 * 有不兼容改动时递增，CLI 据此拒绝读不懂的数据。
 */
export const SCHEMA_VERSION = 1;

/** Text language. 文案语言 */
export type Locale = 'en' | 'zh';

/**
 * Text by language. A library may provide only one, so readers must fall back to the other.
 *
 * 按语言存放的文案。有的库只写了一种语言，读取时要回退到另一种。
 */
export type LocalizedText = Partial<Record<Locale, string>>;

/**
 * How a project uses the library: `package` from npm, `source` copied by the shadcn CLI.
 *
 * 项目使用组件库的方式：`package` 为 npm 包，`source` 为 shadcn CLI 拷贝源码。
 */
export type InstallType = 'package' | 'source';

export interface PackageInstall {
  /** Packages to install, including required peers. 需要安装的包，含必需的 peer 依赖 */
  packages: string[];
  type: 'package';
}

export interface SourceInstall {
  /** Registry item URL containing `{name}`. 含 `{name}` 占位符的 registry 条目地址 */
  registry: string;
  type: 'source';
}

export type InstallMethod = PackageInstall | SourceInstall;

export interface LibraryInfo {
  description: LocalizedText;
  /** Root URL of the docs site. 文档站根地址 */
  docsUrl?: string;
  /** Supported ways to install; the first is the default. 支持的安装方式，第一项为默认 */
  installs: InstallMethod[];
  /** Value of `--lib`, such as `web-ui`. `--lib` 的取值，如 `web-ui` */
  name: string;
  /** Npm package name. npm 包名 */
  package: string;
  platform: 'native' | 'web';
  /** Library version the data was generated from. 生成数据时的组件库版本 */
  version: string;
}

export interface ExportData {
  /**
   * Import path for each install type. A `source` path is relative to the user's source root, since the alias differs
   * between projects.
   *
   * 各安装方式下的引入路径。`source` 的路径相对用户的源码根目录，因为每个项目的别名不同。
   */
  from: Partial<Record<InstallType, string>>;
  kind: 'component' | 'function' | 'hook' | 'type';
  name: string;
}

export interface DeprecationData {
  /** What to do instead. 应该怎么改 */
  message: LocalizedText;
  /** Name of the replacement, if there is a direct one. 有直接替代时的名称 */
  replacement?: string;
}

export interface PropData {
  /** Default as source code, such as `'md'` or `true`. 源码形式的默认值，如 `'md'`、`true` */
  default?: string;
  deprecated?: DeprecationData;
  description: LocalizedText;
  name: string;
  required: boolean;
  /** Type as shown to the reader. 展示用的类型 */
  type: string;
  /**
   * Allowed values when the type is a closed set of literals. Lint checks against it.
   *
   * 类型是有限的字面量集合时的全部可选值，供 lint 校验。
   */
  values?: string[];
}

export interface SlotData {
  description?: LocalizedText;
  /** Key of `classNames`. `classNames` 的键名 */
  name: string;
}

export interface InheritedProps {
  /** Props that are not inherited. 不继承的属性 */
  except?: string[];
  /** Component or element name, such as `Button`, `button` or `Pressable`. 组件或元素名 */
  name: string;
}

export interface ApiData {
  /**
   * Key in `ConfigProvider`. It only applies to `package` installs, because copied source has no config layer.
   *
   * 在 `ConfigProvider` 中的键名。只对 `package` 有效，拷贝的源码不含这一层。
   */
  configKey?: string;
  description?: LocalizedText;
  /** Where the props that are not listed come from. 未列出的属性继承自哪里 */
  inherits?: InheritedProps[];
  /** Exported component name, such as `ButtonIcon`. 导出的组件名，如 `ButtonIcon` */
  name: string;
  /**
   * Own props, plus inherited ones whose default or type changes.
   *
   * 自身的属性，以及默认值或类型被改写的继承属性。
   */
  props: PropData[];
  slots?: SlotData[];
}

export interface ExampleData {
  /** Complete file, importing from the npm package. 完整文件，从 npm 包引入 */
  code: string;
  description?: LocalizedText;
  /** Demo file name without extension, such as `ButtonLoading`. 不含扩展名的 Demo 文件名 */
  name: string;
  title?: LocalizedText;
}

export interface RelatedComponent {
  /** Component name within the same library. 同一个库内的组件名 */
  name: string;
  /** When to choose it instead. 什么时候该改用它 */
  when: LocalizedText;
}

export interface ComponentData {
  /** One entry per exported component. 每个导出的组件一项 */
  api: ApiData[];
  category?: string;
  /** One sentence, used in lists and search. 一句话用途，用于列表和搜索 */
  description: LocalizedText;
  /** Usage in Markdown, without the API tables. Markdown 用法说明，不含 API 表格 */
  docs: LocalizedText;
  /** Path under `docsUrl`. 相对 `docsUrl` 的路径 */
  docsPath?: string;
  examples: ExampleData[];
  exports: ExportData[];
  keywords?: string[];
  /** Kebab-case name, unique in the library. kebab-case 名称，库内唯一 */
  name: string;
  /** Mistakes an AI is likely to make. AI 容易写错的地方 */
  pitfalls?: LocalizedText[];
  related?: RelatedComponent[];
  /** Display name, such as `Alert Dialog`. 展示名称 */
  title: LocalizedText;
}

export interface GuideData {
  /** Full Markdown. 完整的 Markdown 正文 */
  content: LocalizedText;
  description: LocalizedText;
  /** Such as `design`, `installation` or `component-choice`. 如 `design`、`installation`、`component-choice` */
  name: string;
  title: LocalizedText;
}

export interface TokenData {
  /** Value in dark mode, if different. 深色模式下的值，与默认不同时才有 */
  dark?: string;
  description?: LocalizedText;
  /** Such as `color`, `radius` or `size`. 如 `color`、`radius`、`size` */
  group: string;
  name: string;
  value: string;
}

export interface LibraryData {
  components: ComponentData[];
  /** Exports that belong to no component, such as `cn` and shared types. 不属于任何组件的导出，如 `cn` 与公共类型 */
  exports?: ExportData[];
  guides: GuideData[];
  library: LibraryInfo;
  /** See {@link SCHEMA_VERSION}. 见 {@link SCHEMA_VERSION} */
  schemaVersion: number;
  tokens: TokenData[];
}
