import type { BuildOptions } from 'vite';

/** Output paths and dependency groups for admin builds. 管理端构建产物的目录与依赖分组。 */
export interface CreateAdminBuildOptionsOptions {
  /** Path segment that identifies component chunks. 用于识别组件分块的源码路径片段。 */
  componentsDirPattern?: string;

  /** Extensions without a leading dot for files emitted to `images/`. 输出到 `images/` 的文件扩展名，不含前导点。 */
  imageExtensions?: string[];

  /**
   * Map chunk names to package names. A matching key replaces the entire default group.
   *
   * 按分块名指定依赖包列表，同名配置会替换整个默认分组。
   */
  manualChunks?: Record<string, string[]>;

  /** Path segment that identifies page chunks. 用于识别页面分块的源码路径片段。 */
  pagesDirPattern?: string;
}

const DEFAULT_IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'];

const DEFAULT_MANUAL_CHUNKS: Record<string, string[]> = {
  antd: ['antd'],
  il8n: ['react-i18next', 'i18next'],
  react: ['react', 'react-dom'],
  'react-router': ['@tanstack/react-router']
};

/**
 * Group assets by extension, page and component chunks by source path, and dependencies by package name.
 *
 * 按扩展名归类静态资源，按源码路径区分页面和组件分块，按包名拆分依赖。
 */
export function createAdminBuildOptions(options: CreateAdminBuildOptionsOptions = {}): BuildOptions {
  const {
    componentsDirPattern = '/src/components/',
    imageExtensions = DEFAULT_IMAGE_EXTENSIONS,
    manualChunks,
    pagesDirPattern = '/src/pages/'
  } = options;

  return {
    rollupOptions: {
      output: {
        assetFileNames: chunkInfo => {
          const name = chunkInfo.names[0];

          if (name?.endsWith('.css')) {
            return 'css/[name]-[hash].css';
          }

          if (imageExtensions.some(ext => name?.endsWith(`.${ext}`))) {
            return 'images/[name]-[hash].[ext]';
          }

          if (name?.endsWith('.js')) {
            return 'js/[name]-[hash].js';
          }

          return 'assets/[name]-[hash].[ext]';
        },
        chunkFileNames: chunkInfo => {
          const filePath = chunkInfo.facadeModuleId;

          if (filePath?.includes(pagesDirPattern)) {
            const pageName = filePath.split(pagesDirPattern)[1];
            // Keep the page hierarchy but strip brackets from directory names, e.g. users/[id] becomes users/id.
            // 保留页面目录层级，去掉目录名中的方括号，例如将 users/[id] 输出为 users/id。
            const normalizedPageName = pageName?.replace(/\[([^\]]+)\]/g, '$1') || '';
            const path = normalizedPageName.slice(0, normalizedPageName.lastIndexOf('/'));

            return `js/pages/${path}/[name]-[hash].js`;
          }

          if (filePath?.includes(componentsDirPattern)) {
            return 'js/components/[name]-[hash].js';
          }

          return 'js/[name]-[hash].js';
        },
        manualChunks: createManualChunks(manualChunks)
      }
    }
  };
}

/**
 * Use the first matching group and leave unmatched modules to the bundler.
 *
 * 使用首个匹配的分组，未匹配的模块交由打包器自动分配。
 */
function createManualChunks(manualChunks: Record<string, string[]> = {}) {
  const chunkGroups = {
    ...DEFAULT_MANUAL_CHUNKS,
    ...manualChunks
  };

  return (moduleId: string) => {
    const normalizedModuleId = moduleId.replaceAll('\\', '/');

    for (const [chunkName, packages] of Object.entries(chunkGroups)) {
      if (packages.some(packageName => isPackageModule(normalizedModuleId, packageName))) {
        return chunkName;
      }
    }

    return undefined;
  };
}

function isPackageModule(moduleId: string, packageName: string) {
  // Match the full package directory so `react` never captures `react-dom`.
  // 匹配完整包目录，避免 `react` 误匹配 `react-dom`。
  return moduleId.includes(`/node_modules/${packageName.replaceAll('\\', '/')}/`);
}

/** Configure Sass to prepend shared code to each SCSS file. 配置 Sass，在每个 SCSS 文件开头注入共享代码。 */
export function createAdminScssPreprocessorOptions(additionalData: string) {
  return {
    scss: {
      additionalData,
      api: 'modern-compiler' as const
    }
  };
}
