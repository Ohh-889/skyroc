import path from 'node:path';

import { LIBRARIES, type LibraryEntry, PUBLISHED_DATA_URL } from '../libraries';
import { suggest } from '../query';
import { type InstallType, type LibraryData, type Locale, SCHEMA_VERSION } from '../schema';
import { CliError } from './errors';
import { type PackageJson, detectLibraries, findPackageDir, readJson } from './project';

export interface ResolveOptions {
  cwd: string;
  install?: InstallType;
  lib?: string;
  locale?: Locale;
}

export interface LibraryContext {
  cwd: string;
  data: LibraryData;
  entry: LibraryEntry;
  install: InstallType;
  locale: Locale;
  /** What the reader should know about the data, such as a version mismatch. 需要告知读者的情况，如版本不一致 */
  notice?: string;
  /** Directory of the installed package, if any. 已安装的包所在目录 */
  packageDir?: string;
}

/** Online data by URL, so a long-running MCP server downloads it once. 按地址缓存线上数据，MCP 长时间运行时只下载一次 */
const onlineCache = new Map<string, LibraryData>();

function getLibraryEntry(name: string) {
  const entry = LIBRARIES.find(item => item.name === name || item.package === name);

  if (entry) return entry;

  const names = LIBRARIES.map(item => item.name);
  const [closest] = suggest(name, names);

  throw new CliError(
    `Unknown library "${name}".`,
    closest ? `Did you mean "${closest}"?` : `Available libraries: ${names.join(', ')}.`
  );
}

/** Pick the library and how it is used, without reading its data. 确定使用哪个库及使用方式，不读取数据 */
export function resolveLibrary(options: ResolveOptions) {
  const { cwd, install, lib } = options;
  const detected = detectLibraries(cwd);

  if (lib) {
    const entry = getLibraryEntry(lib);
    const match = detected.find(item => item.entry === entry);

    return { entry, install: install ?? match?.install ?? 'package' };
  }

  const names = LIBRARIES.map(item => item.name).join(', ');

  if (detected.length > 1) {
    throw new CliError(
      `This project uses several libraries: ${detected.map(item => item.entry.name).join(', ')}.`,
      'Pass --lib (or `library` in MCP) to choose one.'
    );
  }

  const [match] = detected;

  if (!match) {
    throw new CliError(
      `No Skyroc UI library found in ${path.resolve(cwd)}.`,
      `Pass --lib (or \`library\` in MCP) to choose one: ${names}.`
    );
  }

  return { entry: match.entry, install: install ?? match.install };
}

function assertData(value: unknown, source: string): LibraryData {
  const data = value as Partial<LibraryData> | null;

  if (typeof data?.schemaVersion !== 'number' || !Array.isArray(data.components) || !data.library) {
    throw new CliError(`${source} is not Skyroc component data.`);
  }

  if (data.schemaVersion !== SCHEMA_VERSION) {
    const isNewer = data.schemaVersion > SCHEMA_VERSION;

    throw new CliError(
      `${source} uses data format ${data.schemaVersion}, but this CLI reads format ${SCHEMA_VERSION}.`,
      isNewer ? 'Update @skyroc/cli.' : `Update ${data.library.package}.`
    );
  }

  return data as LibraryData;
}

async function fetchData(entry: LibraryEntry, version: string) {
  // The override is for mirrors and local testing.
  // 可用环境变量改为镜像地址，也便于本地测试
  const template = process.env.SKYROC_DATA_URL ?? PUBLISHED_DATA_URL;
  const url = template.replace('{package}', entry.package).replace('{version}', version);
  const cached = onlineCache.get(url);

  if (cached) return cached;

  let response: Response;

  try {
    response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  } catch {
    throw new CliError(
      `Cannot reach ${url}.`,
      `Check the network, or install ${entry.package} to read its data offline.`
    );
  }

  if (!response.ok) {
    throw new CliError(
      `No component data is published for ${entry.package}@${version} (HTTP ${response.status}).`,
      response.status === 404
        ? `This version does not include the data. Install or update to a version of ${entry.package} that ships dist/ai/components.json.`
        : 'Try again later.'
    );
  }

  const data = assertData(await response.json().catch(() => null), url);

  onlineCache.set(url, data);

  return data;
}

/** Find the library of a project and load its data. 找到项目使用的库并读取数据 */
export async function resolveContext(options: ResolveOptions): Promise<LibraryContext> {
  const { cwd, locale = 'en' } = options;
  const { entry, install } = resolveLibrary(options);
  const packageDir = findPackageDir(cwd, entry.package);

  if (packageDir) {
    const file = path.join(packageDir, 'dist/ai/components.json');
    const local = readJson<unknown>(file);

    if (local) return { cwd, data: assertData(local, file), entry, install, locale, packageDir };
  }

  const version = packageDir ? readJson<PackageJson>(path.join(packageDir, 'package.json'))?.version : undefined;
  const data = await fetchData(entry, version ?? 'latest');
  const notice =
    install === 'source'
      ? `Online data for ${entry.package}@${data.library.version}. The code copied into this project may differ; the local source wins.`
      : `Online data for ${entry.package}@${data.library.version}, because the project has no local copy.`;

  return { cwd, data, entry, install, locale, notice, packageDir };
}
