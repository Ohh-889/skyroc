# Devtools

[English](./README.md) | 简体中文

admin shell 的开发调试面板，只在开发环境使用：TanStack Router 和 TanStack Query 共用一个面板，Jotai 有单独的检视面板，还能把变更记录到 Redux DevTools 时间线。

## 使用

分两步，都只在开发环境生效。

先在 `main.tsx` 里加载 `@shell/devtools/jotai`，要早于应用的其他代码：

```ts
async function bootstrap() {
  if (import.meta.env.DEV) {
    await import('@shell/devtools/jotai');
  }

  await import('./bootstrap');
}

bootstrap();
```

再在 `App.tsx` 里渲染 `AdminDevtools`，用懒加载避免打进生产包：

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

`apps/admin` 就是这样接的，固定的配置写在 `src/config.ts` 的 `globalConfig.devtools` 里。

## 属性

都是可选的。

| 属性          | 说明                                             |
| ------------- | ------------------------------------------------ |
| `router`      | TanStack Router 实例，不传就没有 Router 面板     |
| `queryClient` | QueryClient 实例，不传就没有 Query 面板          |
| `store`       | 要检视的 Jotai store，默认取最近一层 Provider 的 |
| `config`      | 见下文                                           |

## 配置

| 配置项     | 默认值           | 说明                                              |
| ---------- | ---------------- | ------------------------------------------------- |
| `enabled`  | `true`           | 为 `false` 时什么都不渲染                         |
| `router`   | `true`           | 显示 Router 面板，还需要传 `router` 属性          |
| `query`    | `true`           | 显示 Query 面板，还需要传 `queryClient` 属性      |
| `position` | `'bottom-right'` | TanStack 按钮的位置                               |
| `theme`    | –                | `'light'` 或 `'dark'`，TanStack 和 Jotai 面板共用 |
| `jotai`    | `true`           | 为 `false` 时关闭 Jotai，传对象则使用下面的配置   |

`jotai` 的配置：

| 配置项          | 默认值           | 说明                                                       |
| --------------- | ---------------- | ---------------------------------------------------------- |
| `panel`         | `true`           | 显示检视面板和它的按钮                                     |
| `timeline`      | `true`           | 把 atom 的变更记录到 Redux DevTools 浏览器扩展             |
| `name`          | `'skyroc-admin'` | 在 Redux DevTools 里显示的连接名                           |
| `position`      | `'bottom-left'`  | Jotai 按钮的位置                                           |
| `triggerOffset` | –                | `{ top, right, bottom, left }`，调整按钮位置，数字按像素算 |

## 注意事项

- **`@shell/devtools/jotai` 要在创建 store 之前加载。** 它会把 Jotai 的 `createStore` 换成可检视的版本。在它之前创建的 store（比如 `globalStore`），面板和时间线里都看不到 atom。
- **改了 `position` 或 `theme`，TanStack 面板可能没变化。** 它只在挂载时读取这两项，而且浏览器里保存过的设置优先。可以在面板自己的设置里改，或者删掉 localStorage 里的 `tanstack_devtools_settings` 再刷新。Jotai 面板会立即跟随 `theme`。
- **时间线需要安装 Redux DevTools 扩展。** 没装时控制台会有一条警告，装上扩展或者设 `timeline: false` 即可。
- **`triggerOffset` 要和 `position` 的方向一致。** `bottom-left` 就设 `bottom` 和 `left`。应用里把 `left` 设为侧边栏宽度加 8，避免按钮盖住侧边栏。
- **atom 的名字不是这个模块加的。** 它来自 `@skyroc/web-admin-vite` 里的 Jotai Babel preset，由它写入 `debugLabel`。

## 开发

`AdminDevtools.tsx` 是组件和类型，`AdminDevtools.css` 负责 Jotai 按钮的定位，`jotai.ts` 是需要提前加载的入口。它必须单独导入，所以没有从 `index.ts` 导出。
