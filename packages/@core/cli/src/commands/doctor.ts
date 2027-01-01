import fs from 'node:fs';
import path from 'node:path';

import fg from 'fast-glob';

import type { LibraryEntry } from '../libraries';
import { type PackageJson, findPackageDir, findProjectRoot, readJson } from '../resolve/project';
import type { InstallType } from '../schema';

export interface DoctorCheck {
  /** How to fix it. 修复方法 */
  fix?: string;
  message: string;
  ok: boolean;
}

function checkPeer(cwd: string, name: string, major: number | undefined): DoctorCheck {
  const dir = findPackageDir(cwd, name);
  const version = dir && readJson<PackageJson>(path.join(dir, 'package.json'))?.version;
  const range = major ? `${name}@${major}` : name;

  if (!version) return { fix: `Install ${range}.`, message: `${name} is not installed`, ok: false };

  const isSupported = !major || Number.parseInt(version, 10) === major;

  return {
    message: `${name} ${version}${isSupported ? '' : `, but version ${major} is required`}`,
    ok: isSupported,
    ...(!isSupported && { fix: `Install ${range}.` })
  };
}

function normalizeCss(css: string) {
  return css
    .replaceAll(/\/\*[\s\S]*?\*\//g, '')
    .replaceAll(/["']/g, '')
    .replaceAll(/\s+/g, ' ');
}

function hasDirective(css: string, directive: string) {
  const start = css.indexOf(directive);

  // Do not take `@import tailwindcss/theme` for `@import tailwindcss`.
  // 避免把 `@import tailwindcss/theme` 当成 `@import tailwindcss`
  return start !== -1 && !/[\w/-]/.test(css[start + directive.length] ?? '');
}

/** Check that a project is set up for the library. 检查项目是否为组件库做好了配置 */
export function runDoctor(cwd: string, entry: LibraryEntry, install: InstallType): DoctorCheck[] {
  const root = findProjectRoot(cwd);
  const peers = Object.entries(entry.peers).map(([name, major]) => checkPeer(cwd, name, major));
  const checks = install === 'package' ? [checkPeer(cwd, entry.package, undefined), ...peers] : peers;

  const files = fg.sync('**/*.css', {
    absolute: true,
    cwd: root,
    ignore: ['**/node_modules/**', '**/{dist,build,out,coverage}/**', '**/.*/**']
  });
  const styles = files.map(file => ({ css: normalizeCss(fs.readFileSync(file, 'utf-8')), file }));

  for (const { directive } of entry.css.filter(item => !item.install || item.install === install)) {
    const match = styles.find(item => hasDirective(item.css, directive));
    const statement = `${directive.replace(/ (.+)$/, " '$1'")};`;

    checks.push(
      match
        ? { message: `${statement} in ${path.relative(root, match.file)}`, ok: true }
        : { fix: `Add ${statement} to the main CSS file.`, message: `${statement} was not found`, ok: false }
    );
  }

  return checks;
}

export function renderDoctor(checks: DoctorCheck[]) {
  return checks
    .map(item => `- ${item.ok ? 'OK' : 'FAIL'}: ${item.message}${item.fix ? `. ${item.fix}` : ''}`)
    .join('\n');
}
