import fs from 'node:fs';
import path from 'node:path';

import { LIBRARIES, type LibraryEntry } from '../libraries';
import type { InstallType } from '../schema';
import { CliError } from './errors';

export interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  name?: string;
  peerDependencies?: Record<string, string>;
  version?: string;
}

export interface DetectedLibrary {
  entry: LibraryEntry;
  install: InstallType;
}

export function readJson<T>(file: string): T | undefined {
  if (!fs.existsSync(file)) return undefined;

  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as T;
  } catch {
    throw new CliError(`Cannot parse ${file}.`, 'Check that the file is valid JSON.');
  }
}

/** The directory and each of its parents. 目录本身及其各级父目录 */
export function getAncestors(cwd: string) {
  const dirs = [path.resolve(cwd)];

  while (path.dirname(dirs.at(-1)!) !== dirs.at(-1)) dirs.push(path.dirname(dirs.at(-1)!));

  return dirs;
}

/** Root of the closest package, or `cwd` when there is none. 最近的包根目录，找不到时为 `cwd` */
export function findProjectRoot(cwd: string) {
  return getAncestors(cwd).find(dir => fs.existsSync(path.join(dir, 'package.json'))) ?? path.resolve(cwd);
}

/**
 * Directory of an installed package. Also matches when `cwd` is inside the package itself.
 *
 * 已安装的包所在目录。`cwd` 就在该包内部时也能找到。
 */
export function findPackageDir(cwd: string, name: string) {
  const root = findProjectRoot(cwd);

  if (readJson<PackageJson>(path.join(root, 'package.json'))?.name === name) return root;

  return getAncestors(cwd)
    .map(dir => path.join(dir, 'node_modules', name))
    .find(dir => fs.existsSync(path.join(dir, 'package.json')));
}

function getDeclaredPackages(cwd: string) {
  const pkg = readJson<PackageJson>(path.join(findProjectRoot(cwd), 'package.json'));

  return new Set([
    ...Object.keys(pkg?.dependencies ?? {}),
    ...Object.keys(pkg?.devDependencies ?? {}),
    ...Object.keys(pkg?.peerDependencies ?? {}),
    ...(pkg?.name ? [pkg.name] : [])
  ]);
}

/** Libraries the project uses, and how. 项目使用了哪些库，以及使用方式 */
export function detectLibraries(cwd: string): DetectedLibrary[] {
  const declared = getDeclaredPackages(cwd);

  return LIBRARIES.flatMap<DetectedLibrary>(entry => {
    if (declared.has(entry.package)) return [{ entry, install: 'package' }];
    if (entry.sourceMarker && declared.has(entry.sourceMarker)) return [{ entry, install: 'source' }];

    return [];
  });
}

/** Lockfile of each package manager. 各包管理器的 lockfile */
const LOCKFILES = { 'bun.lock': 'bun', 'bun.lockb': 'bun', 'package-lock.json': 'npm', 'yarn.lock': 'yarn' } as const;

export function detectPackageManager(cwd: string) {
  for (const dir of getAncestors(cwd)) {
    if (fs.existsSync(path.join(dir, 'pnpm-lock.yaml'))) return 'pnpm';

    for (const [file, manager] of Object.entries(LOCKFILES)) {
      if (fs.existsSync(path.join(dir, file))) return manager;
    }
  }

  return 'npm';
}
