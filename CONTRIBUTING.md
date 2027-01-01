# Contributing to Skyroc

English | [简体中文](./CONTRIBUTING_ZH.md)

Thanks for helping improve Skyroc. Fixing a bug, adding a test, or correcting an example that doesn’t run are all welcome contributions.

## Where to start

- **Reporting a bug?** Search [existing issues](https://github.com/Ohh-889/skyroc/issues) first. If the problem persists and no issue covers it, [file a report](https://github.com/Ohh-889/skyroc/issues/new/choose). Include the affected package and version, your platform, steps to reproduce the bug, what you expected, and what happened.
- **Proposing a feature?** Describe the problem you’re trying to solve and where the current options fall short. If your proposal changes a public API or spans several packages, we recommend discussing the approach first.
- **Have a question or an idea?** Start a thread in [Discussions](https://github.com/Ohh-889/skyroc/discussions). For small fixes and documentation corrections, feel free to open a pull request directly.

## Run Skyroc locally

If you don’t have write access, fork [Skyroc](https://github.com/Ohh-889/skyroc) and clone your fork. Create a branch from the latest `master`. Branch names like `fix/button-disabled-link`, `feat/calendar-range`, and `docs/form-examples` help others see what you’re working on.

We recommend Node.js 22.19.0 and pnpm 12.31.0 to match the [release workflow](./.github/workflows/release.yml). Install dependencies from the repository root.

```bash
pnpm install --frozen-lockfile
```

Start just the app you need. For example, when working on Web UI, edit the components in `packages/web/shadcn-ui` and try them out in `apps/web-ui-playground`.

| What you’re working on | Source                                             | Start command                              |
| ---------------------- | -------------------------------------------------- | ------------------------------------------ |
| Admin starter          | [apps/admin](./apps/admin)                         | `pnpm --filter skyroc-admin dev`           |
| Full Admin example     | [apps/admin-example](./apps/admin-example)         | `pnpm --filter admin-example dev`          |
| Web UI components      | [packages/web/shadcn-ui](./packages/web/shadcn-ui) | `pnpm --filter skyroc-ui-playground dev`   |
| Native UI components   | [packages/native/ui](./packages/native/ui)         | `pnpm --filter native-ui-playground start` |
| Web UI docs            | [docs/web-ui-docs](./docs/web-ui-docs)             | `pnpm --filter web-ui-docs dev`            |

For native development, set up Expo and the local tools for your target platform. If you’re using the Expo template, run `pnpm --filter expo-templete doctor` to check your setup.

## Make changes

Keep application-specific business logic in `apps/`. For functionality shared across apps, look for an existing implementation in `packages/` first. Before adding a package or changing how packages depend on one another, read the [package architecture guide](./packages/ARCHITECTURE.md).

See [AGENTS.md](./AGENTS.md) for repository-wide coding conventions. For platform-specific changes, also check the [Web guidelines](./packages/web/AGENTS.md) or [Native guidelines](./packages/native/AGENTS.md).

When fixing a bug, try to add a regression test that reproduces it. If you change a public component’s props, default behavior, or styling slots, check its type declarations, examples, and guides in both English and Chinese.

## Verify your changes

Start with the affected workspace. Use the `name` from its `package.json` as the filter. For example, if you’re fixing a bug where a disabled button still follows a link, run the Web UI lint and type checks, then the button tests.

```bash
pnpm exec turbo run lint typecheck --filter=@skyroc/web-ui
pnpm --filter @skyroc/web-ui test __tests__/button.test.tsx
```

If you change logic shared by several components, run the full test suite for the library. When changing a public package, also check the apps and packages that depend on it directly.

```bash
pnpm --filter @skyroc/web-ui test
```

For pull requests targeting `master`, [CI](./.github/workflows/ci.yml) runs `pnpm format:check`, `pnpm lint`, and `pnpm typecheck`. Run any tests, builds, and manual checks relevant to your changes separately.

## Commit your changes and open a pull request

Follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages and pull request titles. Give each commit a single purpose so reviewers can evaluate it independently and revert it if needed. A bug fix and its regression test belong together.

```text
fix(web-ui): prevent disabled button links from navigating
feat(form): expose field subscriptions
docs(web-ui): explain how to customize button styles
```

You can also use the interactive commit tool by running `pnpm --filter skyroc-admin commit`. For prompts in Chinese, run `pnpm --filter skyroc-admin commit:zh`.

When opening a pull request against `master`, use the [PR template](./.github/pull_request_template.md) to cover the following points.

- Explain the problem and identify the affected apps, packages, or platforms. Link any related issues.
- Describe how you verified the change. List the checks that passed and explain which ones you skipped and why.
- For UI or interaction changes, include screenshots or a screen recording. For mobile changes, specify which platforms you tested.
- For breaking changes, show the old and new usage and explain how to migrate.

## When to add a changeset

**Merging a changeset into `master` immediately triggers the release workflow.**

In a regular pull request, explain which public packages are affected and what changes for their users. We collect changesets for routine changes before the Friday release. A critical bug fix can include its changeset for a same-day release.

You can skip the changeset if your changes are limited to documentation, tests, private apps, or internal refactoring that leaves public behavior unchanged.

When preparing a release, run `pnpm changeset` to select the affected public packages, then `pnpm release:status` to review the planned versions. The release workflow handles version bumps and publishing. See [Versioning and Publishing](./PUBLISHING.md) and the [instructions for bilingual Web UI release notes](./.changeset/README.md) for details.
