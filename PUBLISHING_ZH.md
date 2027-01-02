# 版本与发布

[English](./PUBLISHING.md) | 简体中文

本仓库有两套互不影响的版本：

| 版本     | 写在哪里                    | 怎么定                            | 是否发布到 npm |
| -------- | --------------------------- | --------------------------------- | -------------- |
| 项目版本 | 根目录 `package.json`       | 由维护者决定                      | 否             |
| 子包版本 | 各子包自己的 `package.json` | 按 SemVer，由 Changesets 自动计算 | 是             |

## 项目版本

项目版本代表整个 Skyroc 所处的阶段，当前为 `3.1.0`。

- 没有固定的发版时间，什么时候升、升到多少由维护者决定；
- 升级时手动修改根目录 `package.json` 的 `version`，不需要 changeset，也不会触发 npm 发布；
- 在 [`EVOLUTION_ZH.md`](./EVOLUTION_ZH.md) 和 [`EVOLUTION.md`](./EVOLUTION.md) 中简单总结这一版改了什么，不逐条罗列；
- 子包升级不要求项目版本跟着升，反过来也一样。

以下内容均针对子包。

## 发布边界

满足以下条件的 workspace 才参与公共包发布：

- `private` 不是 `true`；
- 已配置可用的构建产物、`files` 和 `publishConfig`；
- 能独立完成构建与发布前检查。

`apps/`、`docs/`、playground、设计原型、`internal/config`、`internal/tsconfig`、`packages/web/admin` 和尚未完成发布配置的 `@skyroc/logger` 均为私有 workspace。私有 workspace 可以维护自身展示或部署版本，但不会被 Changesets 改版本或发布到 npm。

公共包默认完全独立，不配置 `fixed` 或 `linked` 分组。Changesets 会根据 `workspace:*` 依赖图更新必要的内部依赖和下游包版本。

## 发版节奏

版本号遵循 [语义化版本（SemVer）](https://semver.org/lang/zh-CN/)，发布时间采用固定节奏（Release Train）：

- **每周五检查一次**：有影响使用者的改动就发，没有就跳过；
- **严重 bug 当天发**，不等周五；
- **每个包一次只涨一个版本**：一周内有多项改动时，按影响最大的一项决定级别；
- **各包独立发版**：只发有改动的包，不为了对齐版本号而升级其他包。

## 版本级别

| 改动                     | `1.0.0` 及以上的包     | `0.x` 的包             |
| ------------------------ | ---------------------- | ---------------------- |
| 修复 bug，用法不变       | patch：`1.2.0 → 1.2.1` | patch：`0.4.0 → 0.4.1` |
| 新增功能，旧用法仍可用   | minor：`1.2.0 → 1.3.0` | minor：`0.4.0 → 0.5.0` |
| 删除、重命名或改变旧用法 | major：`1.2.0 → 2.0.0` | minor：`0.4.0 → 0.5.0` |

`0.x` 的包有不兼容改动时，必须在变更说明中写明旧用法和替代写法。

### 各包的判断重点

以下改动会影响使用者升级，视为不兼容改动：

| 包                                                                   | 不兼容改动                                                 |
| -------------------------------------------------------------------- | ---------------------------------------------------------- |
| `@skyroc/web-ui`、`@skyroc/native-ui`                                | 删改组件、属性、`classNames` 的 slot 或导出类型            |
| `@skyroc/tailwind-plugin`                                            | 删改主题 token、class 或插件选项                           |
| `@skyroc/form`、`@skyroc/hooks`、`@skyroc/core-state`                | 删改 hook、组件或函数的参数、返回值和行为                  |
| `@skyroc/utils`、`@skyroc/color`、`@skyroc/axios`、`@skyroc/service` | 删改导出函数、子路径导出、类型或默认行为                   |
| `@skyroc/expo-bluetooth`、`@skyroc/expo-wechat`                      | 删改 JS API 或原生配置，提高 Expo、iOS、Android 的最低版本 |
| `create-skyroc`、`@skyroc/scripts`                                   | 删改命令、参数或配置项，提高 Node、Vite 的最低版本         |

### 子包的主版本

子包的主版本不跟随每周节奏，由各包根据自身情况决定：

- 不兼容改动尽量集中到同一个主版本，避免频繁要求使用者迁移；
- `0.x` 的包在公开 API 稳定后发布 `1.0.0`；
- 更新日志以**总结**为主，不逐条罗列提交，写清楚三点：这一版的主要变化、不兼容改动、如何从上一主版本迁移。

## 日常变更

修改过公共包时，在发版前执行：

```bash
pnpm changeset
```

只选择实际影响使用者的公共包。纯文档、测试、内部重构或私有 workspace 变更不需要 changeset。一次跨包功能可以写一个 changeset，并在其中列出所有直接受影响的公共包。

**changeset 推送到 `master` 后会立即触发发版**。平时只提交代码，到周五再统一添加本周的 changeset 并推送；需要紧急修复时，随修复一起推送。

提交前可检查待发布计划：

```bash
pnpm release:status
```

## 自动发布

`master` 收到包含 changeset 的提交后，全程自动执行，无需人工确认：

1. [Version packages](./.github/workflows/version-packages.yml) 创建 Release PR（包含版本号、内部依赖、changelog 和 lockfile 变更），随后自动合并；
2. 自动触发 [Publish packages](./.github/workflows/release.yml)，构建并发布 registry 中尚不存在的非私有包版本；
3. 推送包级 Git tag 并创建 GitHub Release。

日常开发只需要提交功能代码和 `pnpm changeset` 生成的文件，不要手动修改版本号，也不需要在本地执行 `release:version` 或 `release:publish`。

### 仓库一次性配置

1. 在 GitHub 仓库的 `Settings → Actions → General` 中允许 GitHub Actions 创建 Pull Request；
2. 在 npm 上为每个公共包配置 Trusted Publisher，指向本仓库的 `release.yml`。

发布通过 GitHub OIDC 完成身份验证，无需配置 npm token；同时启用 npm provenance，使发布产物能够关联到对应的 GitHub Actions 构建。

## 手动回退流程

只有 GitHub Actions 不可用且必须人工发布时才执行：

```bash
pnpm release:version
pnpm install
pnpm release:publish
```

`release:version` 会消费 changeset 并同步 lockfile；`release:publish` 会先构建全部公共包及其内部依赖，再发布 registry 中不存在的版本。测试和类型检查应在功能提交阶段针对受影响包完成；涉及 `create-skyroc` 或 Expo 原生模块时，仍需检查 tarball、仓库外脚手架或原生 autolinking 等专属发布门禁。

## 应用版本

`apps/admin`、`apps/admin-example` 和 `apps/ruoyi-plus-fast` 的 `pnpm release` 调用 `sa release`，只用于应用自身版本、changelog 和 Git tag，不用于发布 workspace 公共包。禁止在 monorepo 根目录直接执行 `pnpm sa release`。
