import path from 'node:path';

export interface DemoSource {
  filePath: string;
  /** Route in the playground, or `null` for a local demo. playground 中的路由，本地 Demo 为 `null` */
  playgroundRoute: string | null;
}

const PLAYGROUND_BASE = path.resolve(process.cwd(), '../../apps/web-ui-playground/src/app/[locale]/(demo)');

/**
 * Locate the file behind `<Demo src>`:
 *
 * - `@playground/button/modules/ButtonColor`: a playground demo
 * - `@/content/demos/foo`: a file in this app
 *
 * 定位 `<Demo src>` 对应的文件：`@playground/` 指向 playground 的 Demo，`@/` 指向本应用内的文件。
 */
export function resolveDemoSource(src: string): DemoSource {
  const file = path.extname(src) ? src : `${src}.tsx`;

  if (file.startsWith('@playground/')) {
    const relative = file.slice('@playground/'.length);

    return {
      filePath: path.join(PLAYGROUND_BASE, relative),
      playgroundRoute: `/${relative.replace(/\/modules\/[^/]+$/, '')}`
    };
  }

  return {
    filePath: path.resolve(process.cwd(), file.startsWith('@/') ? file.slice(2) : file),
    playgroundRoute: null
  };
}
