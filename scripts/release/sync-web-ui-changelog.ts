import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { readReleasePlan, workspaceRoot } from './release-plan.ts';

async function syncWebUiChangelog(): Promise<void> {
  const plan = await readReleasePlan();
  const release = plan.releases.find(item => item.name === '@skyroc/web-ui' && item.type !== 'none');
  if (!release) return;

  const directory = path.join(workspaceRoot, 'packages/web/shadcn-ui');
  const englishPath = path.join(directory, 'CHANGELOG.md');
  const chinesePath = path.join(directory, 'CHANGELOG_ZH.md');
  const english = await readFile(englishPath, 'utf8');
  const chinese = await readFile(chinesePath, 'utf8');
  const heading = '## ' + release.newVersion;
  const section = english.split(/(?=^## )/m)[1];
  if (!section?.startsWith(heading + '\n')) throw new Error('Missing Web UI release notes for ' + heading);
  if (chinese.split('\n').includes(heading)) return;

  const translated = section
    .replace(/^### Major Changes$/gm, '### 主版本更新')
    .replace(/^### Minor Changes$/gm, '### 次版本更新')
    .replace(/^### Patch Changes$/gm, '### 补丁更新')
    .replace(/^- (.*)$/gm, (_, line: string) => {
      if (line.startsWith('Updated dependencies')) return '- ' + line.replace('Updated dependencies', '更新依赖');
      const match = line.match(/^((?:[a-f0-9]{7,40}: )?).+?\s*<!-- zh-CN: (.+?) -->$/);
      if (!match) throw new Error('Missing <!-- zh-CN: 中文说明 --> in Web UI changeset: ' + line);
      return '- ' + match[1] + match[2];
    });

  const cleaned = section.replace(/ +<!-- zh-CN: .+? -->$/gm, '');
  await writeFile(
    englishPath,
    english.replace(section, () => cleaned)
  );
  await writeFile(
    chinesePath,
    chinese.replace(/^## /m, () => translated.trimEnd() + '\n\n## ')
  );
}

syncWebUiChangelog().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
