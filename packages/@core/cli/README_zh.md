# @skyroc/cli

[English](./README.md) | 简体中文

在终端或 AI 客户端中查询 Skyroc UI 组件的用法、属性、注意事项、示例、设计令牌和设计规则，也可以检查使用了这些组件的代码。

数据随各 UI 包发布，因此查询结果与项目安装的版本一致。目前支持 `@skyroc/web-ui`。

## 使用

在项目中运行：

```bash
npx @skyroc/cli info button --lang zh
```

| 命令                         | 说明                                                      |
| ---------------------------- | --------------------------------------------------------- |
| `list`                       | 列出组件，可用 `--category` 筛选                          |
| `search <query>`             | 按需求查找组件，如 `search 删除前确认`                    |
| `info <component>`           | 引入方式、注意事项、用法和属性，`--examples` 附带示例代码 |
| `demo <component> [example]` | 示例代码                                                  |
| `styling <component>`        | 变体、尺寸和 `classNames` 可用的部位                      |
| `tokens [group]`             | 设计令牌                                                  |
| `design [section]`           | 设计指南                                                  |
| `guide [name] [section]`     | 列出全部指南，或查看其中一篇                              |
| `install [component]`        | 安装命令和 CSS 配置                                       |
| `lint [...targets]`          | 检查引入、属性值、废弃属性和不会渲染的插槽                |
| `doctor`                     | 检查项目的依赖版本和 CSS 配置                             |
| `setup --client <name>`      | 将 MCP 服务加入 AI 客户端的项目配置                       |
| `mcp`                        | 通过 stdio 启动 MCP 服务                                  |
| `build`                      | 生成 `dist/ai/components.json`，供组件库作者使用          |

| 选项        | 可选值              | 默认值     |
| ----------- | ------------------- | ---------- |
| `--lib`     | `web-ui`            | 自动识别   |
| `--install` | `package`、`source` | 自动识别   |
| `--lang`    | `en`、`zh`          | `en`       |
| `--format`  | `markdown`、`json`  | `markdown` |
| `--cwd`     | 项目目录            | 当前目录   |

`lint` 或 `doctor` 发现问题时退出码为 `1`，命令执行失败时为 `2`。

## MCP

将服务加入当前项目。已有配置会保留，加上 `--dry-run` 则只输出结果：

```bash
npx @skyroc/cli setup --client claude
```

`--client` 支持 `claude`、`cursor`、`vscode` 和 `codex`。其他客户端请自行添加：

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

| 工具                | 说明                                                         |
| ------------------- | ------------------------------------------------------------ |
| `list_components`   | 列出全部组件及一句话用途，可按分类筛选                       |
| `search_components` | 按需求描述查找组件，如「删除前确认」                         |
| `get_component`     | 组件的引入方式、注意事项、用法和属性，写组件代码前调用       |
| `get_example`       | 组件的完整示例代码，可指定某一个示例                         |
| `get_styling`       | 组件的变体、尺寸和 `classNames` 可用的部位，自定义样式前调用 |
| `get_tokens`        | 设计令牌，如颜色、圆角和尺寸，可只看某一组                   |
| `get_design_guide`  | 页面设计规则，搭建页面前调用；也可按名称读取其他指南         |
| `get_install`       | 组件库的安装命令和 CSS 配置；拷贝源码时可查单个组件          |
| `get_changelog`     | 两个版本之间的改动，升级组件库时调用，可只看某个组件         |

| 资源                                | 说明                                        |
| ----------------------------------- | ------------------------------------------- |
| `skyroc://web-ui/components/{name}` | 单个组件的说明，内容与 `get_component` 相同 |
| `skyroc://web-ui/guides/{name}`     | 单篇指南的全文                              |

| 提示词                | 参数                      | 说明                                                       |
| --------------------- | ------------------------- | ---------------------------------------------------------- |
| `build-page`          | `description`：要做的页面 | 按设计规则选择组件并搭建页面，覆盖加载、空数据和错误状态   |
| `review-ui`           | `target`：文件或目录      | 检查使用了 Skyroc 组件的代码，按严重程度列出问题和修改方法 |
| `migrate-from-shadcn` | `target`：文件或目录      | 将 shadcn/ui 组件替换为 Skyroc 组件，并保持原有行为        |

## 拷贝源码的项目

如果组件是通过 shadcn CLI 拷贝到项目中的，结果里的引入路径会指向本地文件，也不会包含 `ConfigProvider` 的键名。这类项目没有本地数据，会从已发布的包下载。始终以本地源码为准。

可用环境变量 `SKYROC_DATA_URL` 指定其他下载地址，其中的 `{package}` 和 `{version}` 会被替换。
