#!/usr/bin/env node

import path from 'node:path';

import { type CAC, cac } from 'cac';

import {
  type QueryResult,
  getComponentInfo,
  getComponentStyling,
  getExamples,
  getGuide,
  getInstall,
  getTokens,
  listComponents,
  searchLibrary
} from './commands/queries';
import { suggest } from './query';
import { type LibraryContext, resolveContext, resolveLibrary } from './resolve';
import { CliError, EXIT_CODE } from './resolve/errors';
import type { InstallType, Locale } from './schema';
import { CLI_VERSION } from './version';

type Format = 'json' | 'markdown';

interface RawOptions {
  cwd?: string;
  format?: string;
  install?: string;
  lang?: string;
  lib?: string;
}

function pickOption<T extends string>(name: string, value: string | undefined, allowed: readonly T[]) {
  if (value === undefined || allowed.includes(value as T)) return value as T | undefined;

  throw new CliError(`Invalid value "${value}" for --${name}.`, `Use one of: ${allowed.join(', ')}.`);
}

function parseOptions(raw: RawOptions) {
  return {
    cwd: path.resolve(raw.cwd ?? process.cwd()),
    format: pickOption<Format>('format', raw.format, ['json', 'markdown']) ?? 'markdown',
    install: pickOption<InstallType>('install', raw.install, ['package', 'source']),
    lib: raw.lib,
    locale: pickOption<Locale>('lang', raw.lang, ['en', 'zh']) ?? 'en'
  };
}

function print(value: string) {
  process.stdout.write(`${value.trimEnd()}\n`);
}

function printJson(value: unknown) {
  print(JSON.stringify(value, null, 2));
}

async function runQuery(raw: RawOptions, query: (context: LibraryContext) => QueryResult) {
  const options = parseOptions(raw);
  const context = await resolveContext(options);
  const { data, markdown } = query(context);

  if (options.format === 'json') {
    const { library } = context.data;

    printJson({
      library: library.name,
      version: library.version,
      install: context.install,
      ...(context.notice && { notice: context.notice }),
      data
    });
  } else {
    print(context.notice ? `> ${context.notice}\n\n${markdown}` : markdown);
  }
}

function createCli() {
  const cli = cac('skyroc');

  cli
    .option('--lib <name>', 'Library, such as web-ui (default: detected)')
    .option('--install <type>', 'package or source (default: detected)')
    .option('--lang <lang>', 'en or zh (default: en)')
    .option('--format <format>', 'markdown or json (default: markdown)')
    .option('--cwd <dir>', 'Project directory (default: current directory)');

  cli
    .command('list', 'List components')
    .option('--category <name>', 'Only this category')
    .action((options: RawOptions & { category?: string }) =>
      runQuery(options, context => listComponents(context, options.category))
    );

  cli
    .command('search <...query>', 'Find components for a need')
    .action((query: string[], options: RawOptions) =>
      runQuery(options, context => searchLibrary(context, query.join(' ')))
    );

  cli
    .command('info <component>', 'Show the import, pitfalls, usage and props of a component')
    .option('--examples', 'Include example code')
    .action((name: string, options: RawOptions & { examples?: boolean }) =>
      runQuery(options, context => getComponentInfo(context, name, options.examples))
    );

  cli
    .command('demo <component> [example]', 'Show example code')
    .action((name: string, example: string | undefined, options: RawOptions) =>
      runQuery(options, context => getExamples(context, name, example))
    );

  cli
    .command('styling <component>', 'Show variants, sizes and classNames slots')
    .action((name: string, options: RawOptions) => runQuery(options, context => getComponentStyling(context, name)));

  cli
    .command('tokens [group]', 'Show design tokens')
    .action((group: string | undefined, options: RawOptions) =>
      runQuery(options, context => getTokens(context, group))
    );

  cli
    .command('design [section]', 'Show the design guide')
    .action((section: string | undefined, options: RawOptions) =>
      runQuery(options, context => getGuide(context, 'design', section))
    );

  cli
    .command('guide [name] [section]', 'List guides, or show one')
    .action((name: string | undefined, section: string | undefined, options: RawOptions) =>
      runQuery(options, context => getGuide(context, name, section))
    );

  cli
    .command('install [component]', 'Show the install command and CSS setup')
    .action((name: string | undefined, options: RawOptions) => runQuery(options, context => getInstall(context, name)));

  cli
    .command('lint [...targets]', 'Check code that uses the components')
    .action(async (targets: string[], raw: RawOptions) => {
      const { lintFiles, renderLint } = await import('./commands/lint');
      const options = parseOptions(raw);
      const result = lintFiles(await resolveContext(options), targets);

      if (options.format === 'json') printJson(result);
      else print(renderLint(result));

      if (result.problems.length > 0) process.exitCode = EXIT_CODE.problems;
    });

  cli.command('doctor', 'Check the project setup').action(async (raw: RawOptions) => {
    const { renderDoctor, runDoctor } = await import('./commands/doctor');
    const options = parseOptions(raw);
    const { entry, install } = resolveLibrary(options);
    const checks = runDoctor(options.cwd, entry, install);

    if (options.format === 'json') printJson({ library: entry.name, install, checks });
    else print(renderDoctor(checks));

    if (checks.some(item => !item.ok)) process.exitCode = EXIT_CODE.problems;
  });

  cli
    .command('setup', 'Add the MCP server to the project config of an AI client')
    .option('--client <name>', 'claude, cursor, vscode or codex')
    .option('--dry-run', 'Print the result without writing it')
    .action(async (raw: RawOptions & { client?: string; dryRun?: boolean }) => {
      const { setupClient } = await import('./commands/setup');
      const options = parseOptions(raw);

      if (!raw.client) throw new CliError('--client is required.', 'Use one of: claude, cursor, vscode, codex.');

      const result = setupClient(options.cwd, raw.client, raw.dryRun);

      if (options.format === 'json') printJson({ ...result, dryRun: Boolean(raw.dryRun) });
      else if (result.status === 'unchanged') print(`${result.file} already has the server; nothing changed.`);
      else if (raw.dryRun) print(`${result.file} would be ${result.status}:\n\n${result.content}`);
      else print(`${result.file} ${result.status}.`);
    });

  cli.command('mcp', 'Start the MCP server over stdio').action(async (raw: RawOptions) => {
    const { startServer } = await import('./mcp/server');

    await startServer(parseOptions(raw));
  });

  cli
    .command('build', 'Generate component data for a library (for library authors)')
    .action(async (raw: RawOptions) => {
      const { buildLibrary } = await import('./build');

      print(`Generated ${await buildLibrary(parseOptions(raw).cwd)}`);
    });

  cli.help();
  cli.version(CLI_VERSION);

  return cli;
}

function assertCommand(cli: CAC) {
  if (cli.matchedCommand || cli.options.help || cli.options.version) return;

  const [name] = cli.args;

  if (!name) {
    cli.outputHelp();
    return;
  }

  const [closest] = suggest(
    name,
    cli.commands.map(item => item.name),
    1
  );

  throw new CliError(
    `Unknown command "${name}".`,
    closest ? `Did you mean "${closest}"?` : 'Run skyroc --help to see all commands.'
  );
}

function reportError(error: unknown, isJson: boolean) {
  const isExpected = error instanceof CliError || (error instanceof Error && error.name === 'CACError');
  const message = error instanceof Error ? error.message : String(error);
  const hint = error instanceof CliError ? error.hint : undefined;

  if (isJson) process.stderr.write(`${JSON.stringify({ error: { hint, message } })}\n`);
  else if (isExpected) process.stderr.write(`Error: ${message}${hint ? `\n${hint}` : ''}\n`);
  else process.stderr.write(`${error instanceof Error ? (error.stack ?? message) : message}\n`);

  process.exitCode = EXIT_CODE.failed;
}

async function main() {
  const cli = createCli();

  try {
    cli.parse(process.argv, { run: false });
    assertCommand(cli);
    await cli.runMatchedCommand();
  } catch (error) {
    reportError(error, cli.options.format === 'json');
  }
}

await main();
