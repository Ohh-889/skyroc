# 为 Skyroc 贡献代码

[English](./CONTRIBUTING.md) | 简体中文

感谢你愿意参与 Skyroc。修复一个 Bug、补一条测试、把文档里跑不通的示例改对，都是有价值的贡献。

## 从哪里开始

- **报告 Bug** 前，先搜索[已有 Issue](https://github.com/Ohh-889/skyroc/issues)。如果问题仍然存在，请在[报告中](https://github.com/Ohh-889/skyroc/issues/new/choose)写明受影响的包、版本、运行平台、复现步骤，以及预期和实际结果。
- **提出新功能** 时，请先描述你想解决的问题和现有方案的局限。涉及公共 API 或多个包的改动，建议先讨论方案。
- **咨询用法或讨论想法** 可以到 [Discussions](https://github.com/Ohh-889/skyroc/discussions)。小范围修复和文档纠错可以直接提交 PR。

## 在本地运行

没有仓库写入权限时，先 Fork [Skyroc](https://github.com/Ohh-889/skyroc)，再克隆自己的仓库。从最新的 `master` 创建分支，例如 `fix/button-disabled-link`、`feat/calendar-range` 或 `docs/form-examples`。

推荐使用与[发布流程](./.github/workflows/release.yml)一致的 Node.js 22.19.0 和 pnpm 12.31.0。在仓库根目录安装依赖。

```bash
pnpm install --frozen-lockfile
```

只需启动你要修改的应用。以 Web UI 为例，组件实现放在 `packages/web/shadcn-ui`，可以在 `apps/web-ui-playground` 里查看交互效果。

| 开发内容       | 代码位置                                           | 启动命令                                   |
| -------------- | -------------------------------------------------- | ------------------------------------------ |
| Admin 基础模板 | [apps/admin](./apps/admin)                         | `pnpm --filter skyroc-admin dev`           |
| Admin 完整示例 | [apps/admin-example](./apps/admin-example)         | `pnpm --filter admin-example dev`          |
| Web UI 组件    | [packages/web/shadcn-ui](./packages/web/shadcn-ui) | `pnpm --filter skyroc-ui-playground dev`   |
| Native UI 组件 | [packages/native/ui](./packages/native/ui)         | `pnpm --filter native-ui-playground start` |
| Web UI 文档    | [docs/web-ui-docs](./docs/web-ui-docs)             | `pnpm --filter web-ui-docs dev`            |

开发 Native 功能时，还需要准备 Expo 和目标平台的本地环境。使用 Expo 模板时，可以先运行 `pnpm --filter expo-templete doctor` 检查配置。

## 修改代码

应用自己的业务逻辑放在 `apps/`。修改多个应用共用的能力时，先在 `packages/` 里查找已有实现。新增包或调整包之间的依赖前，请阅读[包结构与依赖方向](./packages/ARCHITECTURE.md)。

通用代码规范见 [AGENTS.md](./AGENTS.md)。涉及具体平台时，再看 [Web 规范](./packages/web/AGENTS.md) 或 [Native 规范](./packages/native/AGENTS.md)。

修复 Bug 时，尽量补一条能复现原问题的测试。修改公共组件的属性、默认行为或样式插槽时，请同步检查类型声明、中英文文档和示例。

## 验证改动

先运行受影响模块的检查。`--filter` 后面填写该模块 `package.json` 中的 `name`。例如，修复 Web UI 中禁用按钮仍能跳转的问题，可以先检查组件库，再运行按钮测试。

```bash
pnpm exec turbo run lint typecheck --filter=@skyroc/web-ui
pnpm --filter @skyroc/web-ui test __tests__/button.test.tsx
```

如果改了多个组件共用的逻辑，再运行整个组件库的测试。修改公共包时，也要检查直接使用它的应用或其他包。

```bash
pnpm --filter @skyroc/web-ui test
```

提交到 `master` 的 PR 会在 [CI](./.github/workflows/ci.yml) 中运行 `pnpm format:check`、`pnpm lint` 和 `pnpm typecheck`。相关测试、构建和手动验证需要按改动范围另行执行。

## 提交和发起 PR

提交信息和 PR 标题遵循 [Conventional Commits](https://www.conventionalcommits.org/)。每次提交聚焦一个目的，方便独立评审和回退。修复代码和对应的回归测试可以放在同一次提交里。

```text
fix(web-ui): prevent disabled button links from navigating
feat(form): expose field subscriptions
docs(web-ui): explain how to customize button styles
```

也可以运行 `pnpm --filter skyroc-admin commit` 使用交互式提交工具。需要中文提示时，运行 `pnpm --filter skyroc-admin commit:zh`。

向 `master` 发起 PR 时，请按 [PR 模板](./.github/pull_request_template.md) 说明以下内容。

- 解决了什么问题，影响哪些应用、包或平台。如有相关 Issue，请附上链接。
- 如何验证改动，哪些检查已通过，哪些尚未执行以及原因。
- 涉及界面或交互变化时，附上截图或录屏。涉及移动端时，注明实际验证过的平台。
- 如果旧用法不再适用，列出原来的写法、替代写法和迁移步骤。

## 什么时候需要 changeset

**包含 changeset 的改动合入 `master` 后会立即触发发布流程。**

日常 PR 里请说明哪些公共包的使用者会受到影响。常规变更在周五发版前统一补充 changeset，严重 Bug 的修复可随附 changeset 当天发布。仅改文档、测试、内部实现且不影响外部行为，或只修改私有应用时，无需 changeset。

准备发版时，运行 `pnpm changeset` 选择受影响的公共包，再用 `pnpm release:status` 检查版本计划。无需手动修改包版本或在本地发布。具体规则见[版本与发布](./PUBLISHING_ZH.md)和 [Web UI 双语变更说明](./.changeset/README.md)。
