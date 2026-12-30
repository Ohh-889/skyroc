# Versioning and Publishing

English | [简体中文](./PUBLISHING_ZH.md)

This repository has two independent kinds of version:

| Version         | Where it lives                | How it is decided                                 | Published to npm |
| --------------- | ----------------------------- | ------------------------------------------------- | ---------------- |
| Project version | Root `package.json`           | By the maintainer                                 | No               |
| Package version | Each package's `package.json` | By SemVer, calculated automatically by Changesets | Yes              |

## Project version

The project version marks the stage Skyroc as a whole has reached. It is currently `3.0.0`.

- There is no fixed schedule. The maintainer decides when to raise it and to what number.
- To raise it, edit `version` in the root `package.json`. No changeset is needed, and nothing is published to npm.
- Briefly summarize what changed in [`EVOLUTION.md`](./EVOLUTION.md) and [`EVOLUTION_ZH.md`](./EVOLUTION_ZH.md), without listing every change.
- A package release does not require a new project version, and vice versa.

Everything below applies to packages only.

## What gets published

A workspace is published only if:

- `private` is not `true`;
- its build output, `files` and `publishConfig` are configured;
- it can be built and pass its pre-publish checks on its own.

`apps/`, `docs/`, the playgrounds, design prototypes, `internal/config`, `internal/tsconfig`, `packages/web/admin` and `@skyroc/logger`, whose publishing setup is unfinished, are private workspaces. They may keep their own display or deployment versions, but Changesets does not bump them or publish them to npm.

Public packages are versioned independently, with no `fixed` or `linked` groups. Changesets follows the `workspace:*` dependency graph to update internal dependencies and dependent packages when needed.

## Release schedule

Version numbers follow [Semantic Versioning (SemVer)](https://semver.org/), and releases follow a fixed schedule (a release train):

- **Check every Friday.** Release if there are changes that affect users; otherwise skip the week.
- **Release fixes for serious bugs the same day** instead of waiting for Friday.
- **Bump each package once per release.** If a week includes several changes, the one with the largest impact decides the level.
- **Release packages independently.** Only release packages that changed; do not bump others to keep the numbers aligned.

## Version levels

| Change                                         | Packages at `1.0.0` or above | Packages at `0.x`      |
| ---------------------------------------------- | ---------------------------- | ---------------------- |
| Fix a bug without changing usage               | patch: `1.2.0 → 1.2.1`       | patch: `0.4.0 → 0.4.1` |
| Add a feature while existing usage still works | minor: `1.2.0 → 1.3.0`       | minor: `0.4.0 → 0.5.0` |
| Remove, rename or change existing usage        | major: `1.2.0 → 2.0.0`       | minor: `0.4.0 → 0.5.0` |

When a `0.x` package has a breaking change, its release note must show the old usage and its replacement.

### What counts as breaking in each package

The following changes affect users when they upgrade and are treated as breaking:

| Packages                                                             | Breaking changes                                                                                          |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `@skyroc/web-ui`, `@skyroc/native-ui`                                | Removing or changing components, props, `classNames` slots or exported types                              |
| `@skyroc/tailwind-plugin`                                            | Removing or changing theme tokens, classes or plugin options                                              |
| `@skyroc/form`, `@skyroc/hooks`, `@skyroc/core-state`                | Removing or changing the parameters, return values or behavior of hooks, components or functions          |
| `@skyroc/utils`, `@skyroc/color`, `@skyroc/axios`, `@skyroc/service` | Removing or changing exported functions, subpath exports, types or default behavior                       |
| `@skyroc/expo-bluetooth`, `@skyroc/expo-wechat`                      | Removing or changing JS APIs or native configuration, or raising the minimum Expo, iOS or Android version |
| `create-skyroc`, `@skyroc/scripts`, `@skyroc/web-admin-vite`         | Removing or changing commands, arguments or options, or raising the minimum Node or Vite version          |

### Major versions of packages

Major versions do not follow the weekly schedule. Each package decides based on its own situation:

- Group breaking changes into one major version where possible, so users do not have to migrate often.
- Release `1.0.0` once a `0.x` package's public API is stable.
- Write the changelog as a **summary** rather than a list of commits. Cover three things: the main changes, the breaking changes, and how to migrate from the previous major version.

## Day-to-day changes

If you changed a public package, run this before the release:

```bash
pnpm changeset
```

Select only the public packages whose users are affected. Changes limited to documentation, tests, internal refactoring or private workspaces do not need a changeset. A feature that spans packages can use one changeset listing every directly affected public package.

**Pushing a changeset to `master` triggers a release immediately.** During the week, commit code only. On Friday, add the week's changesets and push them together. For an urgent fix, push the changeset with the fix.

To check the pending release plan before committing:

```bash
pnpm release:status
```

## Automated publishing

When `master` receives a commit containing a changeset, everything runs automatically with no manual approval:

1. [Version packages](./.github/workflows/version-packages.yml) creates a release PR with the version, internal dependency, changelog and lockfile updates, then merges it.
2. [Publish packages](./.github/workflows/release.yml) is triggered. It builds and publishes the non-private package versions that are not yet in the registry.
3. Per-package Git tags are pushed and GitHub Releases are created.

Day to day, commit only your code and the files generated by `pnpm changeset`. Do not edit package versions by hand or run `release:version` or `release:publish` locally.

### One-time repository setup

1. In the GitHub repository, allow GitHub Actions to create pull requests under `Settings → Actions → General`.
2. On npm, configure a Trusted Publisher for each public package, pointing to this repository's `release.yml`.

Publishing authenticates through GitHub OIDC, so no npm token is needed. npm provenance is also enabled, linking each published package to the GitHub Actions run that built it.

## Manual fallback

Use this only when GitHub Actions is unavailable and a release has to be published by hand:

```bash
pnpm release:version
pnpm install
pnpm release:publish
```

`release:version` consumes the changesets and syncs the lockfile. `release:publish` builds all public packages and their internal dependencies, then publishes the versions missing from the registry. Run tests and type checks for affected packages when committing the feature. Changes to `create-skyroc` or the Expo native modules also need their own release checks, such as inspecting the tarball, scaffolding outside the repository or verifying native autolinking.

## App versions

`pnpm release` in `apps/admin`, `apps/admin-example` and `apps/ruoyi-plus-fast` runs `sa release`. It only handles the app's own version, changelog and Git tag, and does not publish the workspace's public packages. Never run `pnpm sa release` in the monorepo root.
