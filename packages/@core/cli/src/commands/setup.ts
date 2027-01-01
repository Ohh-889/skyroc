import fs from 'node:fs';
import path from 'node:path';

import { CliError } from '../resolve/errors';

const SERVER_NAME = 'skyroc';
const SERVER = { args: ['-y', '@skyroc/cli', 'mcp'], command: 'npx' };

interface ClientConfig {
  file: string;
  /** Key that holds the servers in a JSON config; TOML is used when it is absent. JSON 配置中存放服务的键，缺省表示 TOML */
  key?: string;
}

/** Project-level MCP config of each client. 各客户端的项目级 MCP 配置 */
const CLIENTS = {
  claude: { file: '.mcp.json', key: 'mcpServers' },
  codex: { file: '.codex/config.toml' },
  cursor: { file: '.cursor/mcp.json', key: 'mcpServers' },
  vscode: { file: '.vscode/mcp.json', key: 'servers' }
} satisfies Record<string, ClientConfig>;

export interface SetupResult {
  content: string;
  file: string;
  status: 'created' | 'unchanged' | 'updated';
}

function createTomlContent(current: string) {
  const table = `[mcp_servers.${SERVER_NAME}]`;

  if (current.includes(table)) return current;

  const args = SERVER.args.map(item => `"${item}"`).join(', ');
  const block = `${table}\ncommand = "${SERVER.command}"\nargs = [${args}]\n`;

  return current.trim() ? `${current.trimEnd()}\n\n${block}` : block;
}

function createJsonContent(current: string, key: string, file: string) {
  let config: Record<string, unknown> = {};

  try {
    if (current.trim()) config = JSON.parse(current) as Record<string, unknown>;
  } catch {
    // The file may contain comments; rewriting it would lose them.
    // 文件可能带注释，重写会丢失注释
    throw new CliError(
      `${file} is not plain JSON, so it was left unchanged.`,
      `Add this under "${key}": ${JSON.stringify({ [SERVER_NAME]: SERVER })}`
    );
  }

  // `config` is `null` when the file contains only `null`.
  // 文件内容仅为 `null` 时，`config` 为 `null`
  const servers = (config?.[key] ?? {}) as Record<string, unknown>;

  if (
    !config ||
    typeof config !== 'object' ||
    Array.isArray(config) ||
    typeof servers !== 'object' ||
    Array.isArray(servers)
  ) {
    throw new CliError(`${file} has an unexpected structure, so it was left unchanged.`);
  }

  if (servers[SERVER_NAME]) return current;

  return `${JSON.stringify({ ...config, [key]: { ...servers, [SERVER_NAME]: SERVER } }, null, 2)}\n`;
}

/** Add the MCP server to a client's project config, keeping everything already there. 把 MCP 服务加入客户端的项目配置，保留已有内容 */
export function setupClient(cwd: string, client: string, dryRun = false): SetupResult {
  if (!Object.hasOwn(CLIENTS, client)) {
    throw new CliError(`Unknown client "${client}".`, `Available: ${Object.keys(CLIENTS).join(', ')}.`);
  }

  const { file, key }: ClientConfig = CLIENTS[client as keyof typeof CLIENTS];
  const target = path.join(path.resolve(cwd), file);
  const exists = fs.existsSync(target);
  const current = exists ? fs.readFileSync(target, 'utf-8') : '';
  const content = key ? createJsonContent(current, key, file) : createTomlContent(current);
  const written = exists ? 'updated' : 'created';
  const status = content === current ? 'unchanged' : written;

  if (status !== 'unchanged' && !dryRun) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }

  return { content, file, status };
}
