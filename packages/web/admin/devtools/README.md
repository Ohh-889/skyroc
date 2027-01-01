# Devtools

English | [简体中文](./README_zh.md)

The development-only debugging panels of the admin shell: TanStack Router and TanStack Query share one panel, and Jotai has its own inspector plus a Redux DevTools timeline.

## Usage

Two steps, both for development only.

First, load `@shell/devtools/jotai` in `main.tsx`, before the rest of the app:

```ts
async function bootstrap() {
  if (import.meta.env.DEV) {
    await import('@shell/devtools/jotai');
  }

  await import('./bootstrap');
}

bootstrap();
```

Then render `AdminDevtools` in `App.tsx`, loaded lazily so that it stays out of the production build:

```tsx
import type { AdminDevtoolsProps } from '@shell/devtools';
import { Suspense, lazy } from 'react';

const AdminDevtools = import.meta.env.DEV
  ? lazy(() => import('@shell/devtools').then(mod => ({ default: mod.AdminDevtools })))
  : (_props: AdminDevtoolsProps) => null;

<Suspense fallback={null}>
  <AdminDevtools
    config={{ jotai: { name: 'My Admin', triggerOffset: { left: 256 } }, theme: 'dark' }}
    queryClient={queryClient}
    router={router}
    store={globalStore}
  />
</Suspense>;
```

`apps/admin` is wired this way, with the static options in `globalConfig.devtools` in `src/config.ts`.

## Props

All are optional.

| Prop          | Description                                                           |
| ------------- | --------------------------------------------------------------------- |
| `router`      | TanStack Router instance. Without it there is no Router panel         |
| `queryClient` | QueryClient instance. Without it there is no Query panel              |
| `store`       | Jotai store to inspect. Defaults to the one from the nearest provider |
| `config`      | See below                                                             |

## Configuration

| Option     | Default          | Description                                                   |
| ---------- | ---------------- | ------------------------------------------------------------- |
| `enabled`  | `true`           | `false` renders nothing                                       |
| `router`   | `true`           | Show the Router panel; also needs the `router` prop           |
| `query`    | `true`           | Show the Query panel; also needs the `queryClient` prop       |
| `position` | `'bottom-right'` | Position of the TanStack button                               |
| `theme`    | –                | `'light'` or `'dark'`, for both the TanStack and Jotai panels |
| `jotai`    | `true`           | `false` turns Jotai off; pass an object for the options below |

Options of `jotai`:

| Option          | Default          | Description                                                          |
| --------------- | ---------------- | -------------------------------------------------------------------- |
| `panel`         | `true`           | Show the inspector panel and its button                              |
| `timeline`      | `true`           | Record atom changes in the Redux DevTools browser extension          |
| `name`          | `'skyroc-admin'` | Connection name in Redux DevTools                                    |
| `position`      | `'bottom-left'`  | Position of the Jotai button                                         |
| `triggerOffset` | –                | `{ top, right, bottom, left }`, moves the button; numbers are pixels |

## Pitfalls

- **Load `@shell/devtools/jotai` before any store is created.** It replaces Jotai's `createStore` with an inspectable one. A store created earlier, such as `globalStore`, shows no atoms in the panel or the timeline.
- **Changing `position` or `theme` may not affect the TanStack panel.** It reads them only when it mounts, and settings saved in the browser take priority. Change them in the panel's own settings, or delete `tanstack_devtools_settings` from localStorage and refresh. The Jotai panel follows `theme` immediately.
- **The timeline needs the Redux DevTools extension.** Without it the console shows a warning. Install it or set `timeline: false`.
- **Set `triggerOffset` on the sides named in `position`.** For `bottom-left`, use `bottom` and `left`. The apps set `left` to the sider width plus 8 so the button does not cover the sider.
- **Atom names do not come from this module.** The Jotai Babel preset in `@skyroc/web-admin-vite` writes them as `debugLabel`.

## Development

`AdminDevtools.tsx` holds the component and its types, `AdminDevtools.css` positions the Jotai button, and `jotai.ts` is the early-loading entry. It is not exported from `index.ts`, because it has to be imported on its own.
