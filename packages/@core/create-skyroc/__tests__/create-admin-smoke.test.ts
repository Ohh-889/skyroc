/**
 * `pnpm create skyroc` 端到端冒烟测试。
 *
 * 独立模式此前在「20 个依赖装不上」的状态下静默存活了很久，根因就是没有任何测试真的跑生成流程。 这里对 standalone / workspace 两种模式各生成一次，校验生成物的关键不变量。
 *
 * 不做 `pnpm install`：该测试只验证生成过程和产物结构，registry 依赖可用性由发布流程验证。
 */
import { existsSync } from 'node:fs';
import { lstat, mkdtemp, readFile, readlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { prepareTemplateAssets } from '../src/maintenance/prepare-template-assets';
import { createAdminTemplate } from '../src/scaffold/create-admin';
import { createExpoTemplate } from '../src/scaffold/create-expo';
import { getWorkspaceRoot } from '../src/shared/paths';

const SHELL_DIRS = ['devtools', 'i18n', 'layouts', 'notification', 'runtime', 'styles', 'theme', 'types', 'ui'];

let tempRoot: string;
let expoStandaloneDir: string;
let expoWorkspaceDir: string;
let standaloneDir: string;
let templateAssetsDir: string;
let workspaceDir: string;

interface GeneratedPackageJson {
  author?: {
    email: string;
    name: string;
    url: string;
  };
  bugs?: { url: string };
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  homepage?: string;
  license?: string;
  name: string;
  packageManager?: string;
  pnpm?: Record<string, unknown>;
  repository?: { url: string };
  scripts: Record<string, string>;
  type?: string;
  website?: string;
}

interface GeneratedTsconfig {
  compilerOptions: {
    paths: Record<string, string[]>;
  };
}

async function readJson<T>(filePath: string) {
  return JSON.parse(await readFile(filePath, 'utf8')) as T;
}

beforeAll(async () => {
  tempRoot = await mkdtemp(path.join(tmpdir(), 'skyroc-create-admin-smoke-'));
  expoStandaloneDir = path.join(tempRoot, 'expo-standalone-app');
  expoWorkspaceDir = path.join(tempRoot, 'expo-workspace-app');
  standaloneDir = path.join(tempRoot, 'standalone-app');
  templateAssetsDir = path.join(tempRoot, 'template-assets');
  workspaceDir = path.join(tempRoot, 'workspace-app');

  await prepareTemplateAssets({ targetDir: templateAssetsDir, workspaceRoot: getWorkspaceRoot() });
  await createAdminTemplate('smoke-standalone', { target: standaloneDir, templateAssetsDir });
  await createAdminTemplate('smoke-workspace', { target: workspaceDir, templateAssetsDir, workspace: true });
  await createExpoTemplate('expo-standalone', { target: expoStandaloneDir, templateAssetsDir });
  await createExpoTemplate('expo-workspace', { target: expoWorkspaceDir, templateAssetsDir, workspace: true });
}, 120_000);

afterAll(async () => {
  await rm(tempRoot, { force: true, recursive: true });
});

describe('standalone 模式', () => {
  it('包含仓库根级工程文件与点目录', () => {
    const rootPaths = [
      '.agents',
      '.claude',
      '.cursor',
      '.editorconfig',
      '.gitattributes',
      '.gitignore',
      '.npmignore',
      '.npmrc',
      '.oxfmtrc.json',
      '.vscode',
      'AGENTS.md',
      'CLAUDE.md',
      'skills-lock.json'
    ];

    for (const relativePath of rootPaths) {
      expect(existsSync(path.join(standaloneDir, relativePath)), relativePath).toBe(true);
    }

    expect(existsSync(path.join(standaloneDir, '.git'))).toBe(false);
    expect(existsSync(path.join(standaloneDir, '.turbo'))).toBe(false);
    expect(existsSync(path.join(standaloneDir, '.tanstack'))).toBe(false);
  });

  it('还原 npm 特殊点文件与约定符号链接', async () => {
    const sharedGitignore = await readFile(path.join(getWorkspaceRoot(), '.gitignore'), 'utf8');

    await expect(readFile(path.join(standaloneDir, '.gitignore'), 'utf8')).resolves.toBe(sharedGitignore);
    await expect(readFile(path.join(standaloneDir, '.npmignore'), 'utf8')).resolves.toContain('*.jks');
    await expect(readFile(path.join(standaloneDir, '.npmrc'), 'utf8')).resolves.toContain('registry');

    await Promise.all(
      (
        [
          ['CLAUDE.md', 'AGENTS.md'],
          ['.claude/skills/migrate-oxfmt', '../../.agents/skills/migrate-oxfmt'],
          ['.claude/skills/migrate-oxlint', '../../.agents/skills/migrate-oxlint']
        ] as const
      ).map(async ([relativePath, target]) => {
        const fullPath = path.join(standaloneDir, relativePath);

        expect((await lstat(fullPath)).isSymbolicLink(), relativePath).toBe(true);
        await expect(readlink(fullPath)).resolves.toBe(target);
      })
    );
  });

  it('package.json 使用 admin 应用版本', async () => {
    const pkg = await readJson<GeneratedPackageJson>(path.join(standaloneDir, 'package.json'));

    expect(pkg.name).toBe('smoke-standalone');
    expect(pkg.scripts.dev).toBe('vite --mode test');
    expect(pkg.packageManager).toBeUndefined();
    expect(pkg.pnpm).toBeUndefined();
    expect(pkg.homepage).toBe('https://github.com/Ohh-889/skyroc');
    expect(pkg.bugs?.url).toBe('https://github.com/Ohh-889/skyroc/issues');
    expect(pkg.license).toBe('MIT');
    expect(pkg.author).toEqual({
      email: '1509326266@qq.com',
      name: 'Ohh',
      url: 'https://github.com/mufeng889'
    });
    expect(pkg.repository?.url).toBe('https://github.com/Ohh-889/skyroc.git');
    expect(pkg.type).toBe('module');
    expect(pkg.website).toBe('https://skyroc-admin.com/home/');
  });

  it('包含 Admin 独立项目的 pnpm 构建许可', async () => {
    const workspaceConfig = await readFile(path.join(standaloneDir, 'pnpm-workspace.yaml'), 'utf8');

    expect(workspaceConfig).toBe(`allowBuilds:\n  '@parcel/watcher': true\n  esbuild: true\n  unrs-resolver: true\n`);
  });

  it('shell 源码被完整复制进 src/framework', () => {
    for (const dir of SHELL_DIRS) {
      expect(existsSync(path.join(standaloneDir, 'src/framework', dir)), `src/framework/${dir}`).toBe(true);
    }

    // 抽查 @shell/* 说明符的落点真实存在
    expect(existsSync(path.join(standaloneDir, 'src/framework/devtools/index.ts'))).toBe(true);
    expect(existsSync(path.join(standaloneDir, 'src/framework/devtools/jotai.ts'))).toBe(true);
    expect(existsSync(path.join(standaloneDir, 'src/framework/theme/index.ts'))).toBe(true);
    expect(existsSync(path.join(standaloneDir, 'src/framework/layouts/index.ts'))).toBe(true);
    expect(existsSync(path.join(standaloneDir, 'src/framework/styles/global.css'))).toBe(true);
    expect(existsSync(path.join(standaloneDir, 'src/framework/theme/types/theme.d.ts'))).toBe(true);
  });

  it('测试与包配置不进入生成物', () => {
    expect(existsSync(path.join(standaloneDir, 'src/framework/__tests__'))).toBe(false);
    expect(existsSync(path.join(standaloneDir, 'src/framework/package.json'))).toBe(false);
    expect(existsSync(path.join(standaloneDir, 'src/framework/tsconfig.json'))).toBe(false);
  });

  it('package.json 没有 monorepo 协议，也没有已内联的 shell 包', async () => {
    const pkg = await readJson<GeneratedPackageJson>(path.join(standaloneDir, 'package.json'));
    const all = { ...pkg.dependencies, ...pkg.devDependencies };

    for (const [name, specifier] of Object.entries(all)) {
      expect(specifier, name).not.toMatch(/^workspace:|^catalog:/);
    }

    expect(all['@skyroc/web-admin-shell']).toBeUndefined();

    // 私有包在 registry 上不存在，混进来会让 pnpm install 直接 404。
    const meta = await readJson<{ unpublishedPackages: string[] }>(path.join(templateAssetsDir, 'admin.meta.json'));

    expect(meta.unpublishedPackages).toEqual([]);

    // shell 和 Vite 配置都以源码形式进入项目，不应再以独立包出现。
    const legacy = Object.keys(all).filter(name => name.startsWith('@skyroc/web-admin-'));

    expect(legacy).toEqual([]);
  });

  it('tsconfig 的 @shell 指向 src/framework，且不再引用 monorepo 路径', async () => {
    const tsconfig = await readJson<GeneratedTsconfig>(path.join(standaloneDir, 'tsconfig.json'));

    expect(tsconfig.compilerOptions.paths['@shell/*']).toEqual(['./src/framework/*']);

    const raw = JSON.stringify(tsconfig);

    expect(raw).not.toContain('packages/web/admin');
    expect(raw).not.toContain('@skyroc/tsconfig');
  });

  it('Vite 配置源码复制进 vite/，且默认 shell 指向 src/framework', async () => {
    const viteConfig = await readFile(path.join(standaloneDir, 'vite.config.ts'), 'utf8');
    const presetConfig = await readFile(path.join(standaloneDir, 'vite/config.ts'), 'utf8');

    expect(viteConfig).toContain("from './vite/index.ts'");
    expect(viteConfig).not.toContain('packages/web');
    expect(presetConfig).toContain("DEFAULT_SHELL_ALIAS = 'src/framework'");
    expect(presetConfig).not.toContain('packages/web');
    expect(existsSync(path.join(standaloneDir, 'vite/plugins/index.ts'))).toBe(true);
  });

  it('Vite 配置 import 的包都已写进 package.json', async () => {
    const { readdirSync } = await import('node:fs');
    const pkg = await readJson<GeneratedPackageJson>(path.join(standaloneDir, 'package.json'));
    const all = { ...pkg.dependencies, ...pkg.devDependencies };
    const files = readdirSync(path.join(standaloneDir, 'vite'), { recursive: true }).map(String);
    const sources = await Promise.all(
      files.filter(file => file.endsWith('.ts')).map(file => readFile(path.join(standaloneDir, 'vite', file), 'utf8'))
    );
    const imported = sources
      .flatMap(source => Array.from(source.matchAll(/from '([^'.][^']*)'/g), match => match[1]!))
      .filter(specifier => !specifier.startsWith('node:'))
      .map(specifier =>
        specifier
          .split('/')
          .slice(0, specifier.startsWith('@') ? 2 : 1)
          .join('/')
      );

    expect(imported.length).toBeGreaterThan(0);
    expect(imported.filter(name => !all[name])).toEqual([]);
  });

  it('业务源码里的 @shell import 在 src/framework 下都能落到实际文件', async () => {
    // 生成物自查：src 里每个 `from '@shell/...'` 的说明符都必须能映射到 framework 里的真实路径
    const { readdirSync } = await import('node:fs');

    function collectSourceFiles(dir: string): string[] {
      return readdirSync(path.join(standaloneDir, dir), { withFileTypes: true }).flatMap(entry => {
        const relativePath = `${dir}/${entry.name}`;

        if (entry.isDirectory()) return collectSourceFiles(relativePath);

        return /\.tsx?$/.test(entry.name) ? [relativePath] : [];
      });
    }

    const files = collectSourceFiles('src');
    const missing: string[] = [];

    await Promise.all(
      files.map(async file => {
        const content = await readFile(path.join(standaloneDir, file), 'utf8');

        for (const match of content.matchAll(/from '@shell\/([^']+)'/g)) {
          const specifier = match[1]!;
          const base = path.join(standaloneDir, 'src/framework', specifier);
          const candidates = [
            base,
            `${base}.ts`,
            `${base}.tsx`,
            path.join(base, 'index.ts'),
            path.join(base, 'index.tsx')
          ];

          if (!candidates.some(candidate => existsSync(candidate))) {
            missing.push(`${file}: @shell/${specifier}`);
          }
        }
      })
    );

    expect(missing).toEqual([]);
  });
});

describe('workspace 模式', () => {
  it('包含 Admin 项目的 pnpm 构建许可', async () => {
    const workspaceConfig = await readFile(path.join(workspaceDir, 'pnpm-workspace.yaml'), 'utf8');

    expect(workspaceConfig).toBe(`allowBuilds:\n  '@parcel/watcher': true\n  esbuild: true\n  unrs-resolver: true\n`);
  });

  it('不复制 shell，走 packages/web/admin 的共享副本', async () => {
    expect(existsSync(path.join(workspaceDir, 'src/framework'))).toBe(false);

    const pkg = await readJson<GeneratedPackageJson>(path.join(workspaceDir, 'package.json'));

    // shell 经 @shell 别名按目录访问，不需要任何人声明依赖：
    // pnpm 对 workspace 包一律安装其自身依赖，turbo 上 shell 也没有 build 任务可依赖
    expect(pkg.dependencies['@skyroc/web-admin-shell']).toBeUndefined();
    expect(pkg.packageManager).toBeUndefined();
    expect(pkg.pnpm).toBeUndefined();

    const viteConfig = await readFile(path.join(workspaceDir, 'vite.config.ts'), 'utf8');

    expect(viteConfig).toContain("from '../../packages/web/admin-vite/src/index.ts'");
    expect(existsSync(path.join(workspaceDir, 'vite'))).toBe(false);
  });
});

describe('Expo standalone 模式', () => {
  it('复用共享 root，并排除 Expo 与原生生成物', async () => {
    expect(existsSync(path.join(expoStandaloneDir, '.agents'))).toBe(true);
    expect(existsSync(path.join(expoStandaloneDir, '.vscode'))).toBe(true);
    expect(existsSync(path.join(expoStandaloneDir, 'ios'))).toBe(false);
    expect(existsSync(path.join(expoStandaloneDir, 'android'))).toBe(false);
    expect(existsSync(path.join(expoStandaloneDir, '.expo'))).toBe(false);
    expect(existsSync(path.join(expoStandaloneDir, 'expo-env.d.ts'))).toBe(false);
    expect(existsSync(path.join(expoStandaloneDir, 'scripts/commands/ios/build-ipa.sh'))).toBe(true);
    expect(existsSync(path.join(expoStandaloneDir, 'scripts/commands/android/build-apk.sh'))).toBe(true);

    const gitignore = await readFile(path.join(expoStandaloneDir, '.gitignore'), 'utf8');
    const sharedGitignore = await readFile(path.join(getWorkspaceRoot(), '.gitignore'), 'utf8');

    expect(gitignore).toBe(sharedGitignore);
    expect(gitignore).toContain('ios/');
    expect(gitignore).toContain('android/');
  });

  it('物化依赖、tsconfig、oxlint 与 native-ui 样式路径', async () => {
    const pkg = await readJson<GeneratedPackageJson>(path.join(expoStandaloneDir, 'package.json'));
    const all = { ...pkg.dependencies, ...pkg.devDependencies };

    expect(pkg.name).toBe('expo-standalone');
    expect(pkg.scripts.start).toBe('dotenv -e .env.dev -- expo start');
    expect(pkg.packageManager).toBeUndefined();
    expect(pkg.pnpm).toBeUndefined();

    for (const [name, specifier] of Object.entries(all)) {
      expect(specifier, name).not.toMatch(/^workspace:|^catalog:/);
    }

    const tsconfig = await readFile(path.join(expoStandaloneDir, 'tsconfig.json'), 'utf8');
    const oxlint = await readFile(path.join(expoStandaloneDir, '.oxlintrc.json'), 'utf8');
    const globalCss = await readFile(path.join(expoStandaloneDir, 'src/global.css'), 'utf8');

    expect(tsconfig).not.toContain('"extends"');
    expect(oxlint).not.toContain('../../internal');
    // 扫描路径由 native-ui 的样式入口自带，应用侧不应再写死 src / dist
    expect(globalCss).toContain("@import '@skyroc/native-ui/uniwind.css';");
    expect(globalCss).not.toMatch(/@skyroc\/native-ui\/(?:src|dist)/);
  });

  it('保留现有 Expo 应用标识', async () => {
    const appConfig = await readFile(path.join(expoStandaloneDir, 'app.config.ts'), 'utf8');

    expect(appConfig).toContain("const BUNDLE_ID = 'com.example.skyroc'");
    expect(appConfig).toContain("slug: 'expo-templete'");
    expect(appConfig).toContain('const SCHEME = `expotemplete');
  });
});

describe('Expo workspace 模式', () => {
  it('保留 workspace 协议与 native-ui 样式入口', async () => {
    const pkg = await readJson<GeneratedPackageJson>(path.join(expoWorkspaceDir, 'package.json'));
    const globalCss = await readFile(path.join(expoWorkspaceDir, 'src/global.css'), 'utf8');

    expect(pkg.name).toBe('expo-workspace');
    expect(pkg.dependencies['@skyroc/native-ui']).toBe('workspace:*');
    expect(pkg.dependencies['react-native-modal']).toBe('catalog:native');
    expect(globalCss).toContain("@import '@skyroc/native-ui/uniwind.css';");
  });
});
