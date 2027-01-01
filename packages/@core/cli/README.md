# @skyroc/cli

English | [简体中文](./README_zh.md)

Looks up Skyroc UI components from the terminal or an AI client: usage, props, pitfalls, examples, design tokens and design rules. It also checks code that uses them.

The data ships with each UI package, so the answers match the version installed in your project. Currently supports `@skyroc/web-ui`.

## Usage

Run it in your project:

```bash
npx @skyroc/cli info button
```

| Command                      | Description                                                        |
| ---------------------------- | ------------------------------------------------------------------ |
| `list`                       | List components; `--category` limits the list                      |
| `search <query>`             | Find components for a need, such as `search confirm before delete` |
| `info <component>`           | Import, pitfalls, usage and props; `--examples` adds example code  |
| `demo <component> [example]` | Example code                                                       |
| `styling <component>`        | Variants, sizes and `classNames` slots                             |
| `tokens [group]`             | Design tokens                                                      |
| `design [section]`           | Design guide                                                       |
| `guide [name] [section]`     | List guides, or show one                                           |
| `install [component]`        | Install command and CSS setup                                      |
| `lint [...targets]`          | Check imports, prop values, deprecated props and ignored slots     |
| `doctor`                     | Check the versions and CSS setup of the project                    |
| `setup --client <name>`      | Add the MCP server to the project config of an AI client           |
| `mcp`                        | Start the MCP server over stdio                                    |
| `build`                      | Generate `dist/ai/components.json`, for library authors            |

| Option      | Values              | Default           |
| ----------- | ------------------- | ----------------- |
| `--lib`     | `web-ui`            | Detected          |
| `--install` | `package`, `source` | Detected          |
| `--lang`    | `en`, `zh`          | `en`              |
| `--format`  | `markdown`, `json`  | `markdown`        |
| `--cwd`     | Project directory   | Current directory |

The exit code is `1` when `lint` or `doctor` finds problems, and `2` when a command fails.

## MCP

Add the server to the current project. Existing settings are kept, and `--dry-run` only prints the result:

```bash
npx @skyroc/cli setup --client claude
```

`--client` accepts `claude`, `cursor`, `vscode` and `codex`. For other clients, add this to their config:

```json
{
  "mcpServers": {
    "skyroc": {
      "command": "npx",
      "args": ["-y", "@skyroc/cli", "mcp"]
    }
  }
}
```

| Tool                | Description                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `list_components`   | List all components with a one-line purpose, optionally by category                        |
| `search_components` | Find components for a need, such as "confirm before deleting"                              |
| `get_component`     | Import, pitfalls, usage and props of a component; called before writing its code           |
| `get_example`       | Complete example code of a component, or one example by name                               |
| `get_styling`       | Variants, sizes and `classNames` slots of a component; called before customizing its style |
| `get_tokens`        | Design tokens such as colors, radii and sizes, optionally one group                        |
| `get_design_guide`  | Design rules for pages, called before building one; also reads other guides by name        |
| `get_install`       | Install command and CSS setup of the library, or of one component when copying source      |
| `get_changelog`     | Changes between two versions, for upgrades; optionally for one component                   |

| Resource                            | Description                                           |
| ----------------------------------- | ----------------------------------------------------- |
| `skyroc://web-ui/components/{name}` | Reference of a component, the same as `get_component` |
| `skyroc://web-ui/guides/{name}`     | Full text of a guide                                  |

| Prompt                | Argument                         | Description                                                                                  |
| --------------------- | -------------------------------- | -------------------------------------------------------------------------------------------- |
| `build-page`          | `description`: the page to build | Choose components and build a page by the design rules, with loading, empty and error states |
| `review-ui`           | `target`: file or folder         | Review code that uses Skyroc components, and report problems by severity with fixes          |
| `migrate-from-shadcn` | `target`: file or folder         | Replace shadcn/ui components with Skyroc components, keeping the behavior                    |

## Copied source

If the shadcn CLI copied the components into your project, imports in the answers point to the local files and `ConfigProvider` keys are left out. The project has no local data in this case, so it is downloaded from the published package. The local source always wins.

Set `SKYROC_DATA_URL` to download from another address; `{package}` and `{version}` are replaced.
