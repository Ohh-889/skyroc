/**
 * Write the static files AI tools read: `/design.md`, `/components/<name>/semantic.md` and the agent skills index. They
 * are plain assets, so the deployed worker serves them without the file system.
 *
 * 生成供 AI 工具读取的静态文件：`/design.md`、`/components/<name>/semantic.md` 和 agent skills 索引。 它们是普通静态资源，部署后的 Worker 不需要读文件系统。
 *
 * `--optional` skips missing sources, for `next dev`. `--optional` 会跳过缺失的来源，供 `next dev` 使用。
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(appRoot, '../..');
const publicDir = path.join(appRoot, 'public');
const uiRoot = path.join(repoRoot, 'packages/web/shadcn-ui');
const skillsRoot = path.join(repoRoot, 'skills');

// Skills of this library; the repository holds skills for other libraries too.
// 只发布本库的 skill，仓库里还会有其他库的
const SKILLS = ['skyroc-web-ui'];

const isOptional = process.argv.includes('--optional');

/** 来源缺失时：正式构建报错，开发时警告并跳过 */
function hasSource(file, hint) {
  if (fs.existsSync(file)) return true;

  const message = `Missing ${path.relative(repoRoot, file)}. ${hint}`;

  if (!isOptional) throw new Error(message);

  console.warn(`${message} Skipped.`);

  return false;
}

function write(file, content) {
  const target = path.join(publicDir, file);

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

function generateDesign() {
  const file = path.join(uiRoot, 'DESIGN.md');

  if (hasSource(file, 'Restore the design guide.')) write('design.md', fs.readFileSync(file, 'utf-8'));
}

function pickText(text) {
  return text?.zh ?? text?.en ?? '';
}

function renderSemantic(component) {
  const sections = component.api
    .filter(item => item.slots?.length)
    .map(item => {
      const rows = item.slots.map(slot => `| \`${slot.name}\` | ${pickText(slot.description) || '-'} |`);
      const sample = `<${item.name} classNames={{ ${item.slots[0].name}: 'your-class' }} />`;

      return [
        `## ${item.name}`,
        ['| slot | 说明 |', '| --- | --- |', ...rows].join('\n'),
        `\`\`\`tsx\n${sample}\n\`\`\``
      ].join('\n\n');
    });

  if (!sections.length) return null;

  return `${[`# ${component.title.en ?? component.name} 可定制部位`, '通过 `classNames` 按部位覆盖样式。', ...sections].join('\n\n')}\n`;
}

function generateSemantic() {
  const outputDir = path.join(publicDir, 'components');
  const file = path.join(uiRoot, 'dist/ai/components.json');

  fs.rmSync(outputDir, { force: true, recursive: true });

  if (!hasSource(file, 'Run `pnpm --filter @skyroc/web-ui build` first.')) return;

  for (const component of JSON.parse(fs.readFileSync(file, 'utf-8')).components) {
    const content = renderSemantic(component);

    if (content) write(`components/${component.name}/semantic.md`, content);
  }
}

/** 读取 frontmatter 的 description，支持单行与折叠写法 */
function readDescription(content, file) {
  const frontmatter = /^---\n([\s\S]*?)\n---/.exec(content)?.[1] ?? '';
  const match = /^description:[ \t]*(?:[>|]-?[ \t]*\n((?:[ \t]+.*(?:\n|$))+)|(.+))/m.exec(frontmatter);
  const description = (match?.[1] ?? match?.[2] ?? '')
    .replaceAll(/\s+/g, ' ')
    .trim()
    .replaceAll(/^(['"])(.*)\1$/g, '$2');

  if (!description) throw new Error(`${file}: missing description`);

  return description;
}

/** 索引格式见 https://schemas.agentskills.io/discovery/0.2.0/schema.json */
function generateSkills() {
  const baseUrl = '.well-known/agent-skills';
  const skills = [];

  fs.rmSync(path.join(publicDir, baseUrl), { force: true, recursive: true });

  for (const name of SKILLS) {
    const directory = path.join(skillsRoot, name);
    const file = path.join(directory, 'SKILL.md');

    if (hasSource(file, 'Restore the skill.')) {
      const content = fs.readFileSync(file, 'utf-8');

      fs.cpSync(directory, path.join(publicDir, baseUrl, name), {
        filter: source => path.basename(source) !== '.DS_Store',
        recursive: true
      });

      skills.push({
        name,
        type: 'skill-md',
        description: readDescription(content, file),
        url: `/${baseUrl}/${name}/SKILL.md`,
        digest: `sha256:${createHash('sha256').update(content).digest('hex')}`
      });
    }
  }

  if (skills.length) {
    const index = { $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json', skills };

    write(`${baseUrl}/index.json`, `${JSON.stringify(index, null, 2)}\n`);
  }
}

generateDesign();
generateSemantic();
generateSkills();
