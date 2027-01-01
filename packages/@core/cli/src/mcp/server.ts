import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

import {
  type QueryResult,
  getChangelog,
  getComponentInfo,
  getComponentStyling,
  getExamples,
  getGuide,
  getInstall,
  getTokens,
  listComponents,
  searchLibrary
} from '../commands/queries';
import { LIBRARIES } from '../libraries';
import { type LibraryContext, type ResolveOptions, resolveContext } from '../resolve';
import { CliError } from '../resolve/errors';
import { CLI_VERSION } from '../version';

const INSTRUCTIONS = `Reference for Skyroc UI component libraries.

- Call get_component before you write or edit a Skyroc component. Its API differs from shadcn/ui and from Radix UI, so do not guess props.
- Not sure which component fits? Call search_components with what the user needs.
- Call get_design_guide before you lay out a page.
- The library and install type are detected from the project. "package" imports from npm; "source" means the shadcn CLI copied the code into the project, and that local code is the reference.`;

const libraryNames = LIBRARIES.map(item => item.name);

/** Arguments every tool accepts. 所有工具都支持的参数 */
const commonInput = {
  install: z
    .enum(['package', 'source'])
    .optional()
    .describe('"package" for npm, "source" for code copied by the shadcn CLI. Detected from the project by default.'),
  library: z
    .string()
    .optional()
    .describe(`Library name: ${libraryNames.join(', ')}. Detected from the project by default.`)
};

const nameInput = z.string().describe('Component name, such as "alert-dialog" or "AlertDialog".');

interface CommonArgs {
  install?: 'package' | 'source';
  library?: string;
}

function toErrorText(error: unknown) {
  if (error instanceof CliError) return [error.message, error.hint].filter(Boolean).join(' ');

  return error instanceof Error ? error.message : String(error);
}

function toPrompt(text: string) {
  return { messages: [{ content: { text, type: 'text' as const }, role: 'user' as const }] };
}

export function createServer(options: ResolveOptions) {
  const server = new McpServer({ name: 'skyroc', version: CLI_VERSION }, { instructions: INSTRUCTIONS });

  function getContext(args: CommonArgs = {}) {
    return resolveContext({ ...options, install: args.install ?? options.install, lib: args.library ?? options.lib });
  }

  /** Run a query and turn failures into a result the model can act on. 执行查询，失败时返回模型能据此处理的结果 */
  async function answer(args: CommonArgs, query: (context: LibraryContext) => QueryResult) {
    try {
      const context = await getContext(args);
      const { markdown } = query(context);
      const { name, version } = context.data.library;
      const header = [`${name}@${version} (${context.install})`, context.notice].filter(Boolean).join('. ');

      return { content: [{ text: `> ${header}\n\n${markdown}`, type: 'text' as const }] };
    } catch (error) {
      return { content: [{ text: toErrorText(error), type: 'text' as const }], isError: true };
    }
  }

  const annotations = { readOnlyHint: true };

  server.registerTool(
    'list_components',
    {
      annotations,
      description: 'List all components with a one-line purpose. Use search_components when you know what you need.',
      inputSchema: { ...commonInput, category: z.string().optional().describe('Only this category.') }
    },
    args => answer(args, context => listComponents(context, args.category))
  );

  server.registerTool(
    'search_components',
    {
      annotations,
      description: 'Find components for a need, such as "confirm before deleting". Call when unsure which one fits.',
      inputSchema: { ...commonInput, query: z.string().min(1).describe('What the user needs, in English or Chinese.') }
    },
    args => answer(args, context => searchLibrary(context, args.query))
  );

  server.registerTool(
    'get_component',
    {
      annotations,
      description:
        'Get the import, pitfalls, usage and props of a component. Call before writing or editing it; the API differs from shadcn/ui.',
      inputSchema: { ...commonInput, name: nameInput }
    },
    args => answer(args, context => getComponentInfo(context, args.name))
  );

  server.registerTool(
    'get_example',
    {
      annotations,
      description: 'Get complete example code of a component. Without `example`, returns all of its examples.',
      inputSchema: {
        ...commonInput,
        example: z.string().optional().describe('Example name listed by get_component.'),
        name: nameInput
      }
    },
    args => answer(args, context => getExamples(context, args.name, args.example))
  );

  server.registerTool(
    'get_styling',
    {
      annotations,
      description: 'Get the variants, sizes and classNames slots of a component. Call before customizing its style.',
      inputSchema: { ...commonInput, name: nameInput }
    },
    args => answer(args, context => getComponentStyling(context, args.name))
  );

  server.registerTool(
    'get_tokens',
    {
      annotations,
      description: 'Get design tokens. Call before choosing colors, radii or sizes; do not hard-code values.',
      inputSchema: { ...commonInput, group: z.string().optional().describe('Only this group, such as "color".') }
    },
    args => answer(args, context => getTokens(context, args.group))
  );

  server.registerTool(
    'get_design_guide',
    {
      annotations,
      description:
        'Get the design rules for pages: hierarchy, layout, states and overlays. Call before building a page. Other guides are available by name.',
      inputSchema: {
        ...commonInput,
        guide: z.string().optional().describe('Guide name. Default is "design".'),
        section: z.string().optional().describe('Only the section with this heading.')
      }
    },
    args => answer(args, context => getGuide(context, args.guide ?? 'design', args.section))
  );

  server.registerTool(
    'get_install',
    {
      annotations,
      description: 'Get the install command and CSS setup of the library, or of one component when copying source.',
      inputSchema: { ...commonInput, name: nameInput.optional() }
    },
    args => answer(args, context => getInstall(context, args.name))
  );

  server.registerTool(
    'get_changelog',
    {
      annotations,
      description: 'Get changes between two versions. Call when upgrading the library.',
      inputSchema: {
        ...commonInput,
        from: z.string().optional().describe('Changes after this version.'),
        name: nameInput.optional().describe('Only changes that mention this component.'),
        to: z.string().optional().describe('Changes up to and including this version.')
      }
    },
    args => answer(args, context => getChangelog(context, args))
  );

  server.registerResource(
    'guide',
    new ResourceTemplate('skyroc://{library}/guides/{name}', {
      list: async () => {
        const context = await getContext().catch(() => undefined);

        return {
          resources: (context?.data.guides ?? []).map(item => ({
            mimeType: 'text/markdown',
            name: `${context!.entry.name}: ${item.name}`,
            uri: `skyroc://${context!.entry.name}/guides/${item.name}`
          }))
        };
      }
    }),
    { description: 'Guides, including the design rules', mimeType: 'text/markdown' },
    async (uri, { library, name }) => {
      const context = await getContext({ library: String(library) });

      return {
        contents: [{ mimeType: 'text/markdown', text: getGuide(context, String(name)).markdown, uri: uri.href }]
      };
    }
  );

  server.registerResource(
    'component',
    new ResourceTemplate('skyroc://{library}/components/{name}', {
      list: async () => {
        const context = await getContext().catch(() => undefined);

        return {
          resources: (context?.data.components ?? []).map(item => ({
            mimeType: 'text/markdown',
            name: `${context!.entry.name}: ${item.name}`,
            uri: `skyroc://${context!.entry.name}/components/${item.name}`
          }))
        };
      }
    }),
    { description: 'Reference of a component', mimeType: 'text/markdown' },
    async (uri, { library, name }) => {
      const context = await getContext({ library: String(library) });
      const { markdown } = getComponentInfo(context, String(name));

      return { contents: [{ mimeType: 'text/markdown', text: markdown, uri: uri.href }] };
    }
  );

  server.registerPrompt(
    'build-page',
    {
      argsSchema: { description: z.string().describe('The page to build.') },
      description: 'Build a page with Skyroc components'
    },
    ({ description }) =>
      toPrompt(`Build this page with Skyroc UI: ${description}

1. Call get_design_guide and follow its rules.
2. Call search_components to choose components, then get_component for each one you use.
3. Cover the loading, empty and error states.
4. Run the project's type check and \`npx @skyroc/cli lint\`, then fix what they report.`)
  );

  server.registerPrompt(
    'review-ui',
    {
      argsSchema: { target: z.string().describe('File or folder to review.') },
      description: 'Review code that uses Skyroc components'
    },
    ({ target }) =>
      toPrompt(`Review the Skyroc UI code in ${target}.

1. Run \`npx @skyroc/cli lint ${target}\`.
2. Call get_component for each component used, and check the code against its pitfalls and related components.
3. Call get_design_guide and check hierarchy, states and accessibility.
4. Report problems by severity, with the file, the line and a fix.`)
  );

  server.registerPrompt(
    'migrate-from-shadcn',
    {
      argsSchema: { target: z.string().describe('File or folder to migrate.') },
      description: 'Replace shadcn/ui components with Skyroc components'
    },
    ({ target }) =>
      toPrompt(`Replace the shadcn/ui components in ${target} with Skyroc UI.

1. List the shadcn/ui components used, and call get_component for the match of each one.
2. Prefer the complete component over composing its parts, unless the structure needs it.
3. Map props by their documented meaning; do not assume that names or values are the same.
4. Keep the behavior and accessible names unchanged, then run the type check and \`npx @skyroc/cli lint ${target}\`.`)
  );

  return server;
}

export async function startServer(options: ResolveOptions) {
  // stdout carries the protocol, so nothing else may be printed there.
  // stdout 用于传输协议，不能再输出其他内容
  await createServer(options).connect(new StdioServerTransport());
}
