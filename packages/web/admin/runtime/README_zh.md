# Runtime

[English](./README.md) | 简体中文 · [API](#api)

`@shell/runtime` 通过比较当前运行的 JavaScript 和线上 `index.html` 的构建时间，检测后台页面打开期间的版本变化。宿主应用负责提示用户、保护未保存的数据和刷新页面。

## 使用

`create-skyroc` 生成的 Admin 项目已接入更新检测。启动时，`src/bootstrap.tsx` 调用 `src/plugins/index.ts` 中的 `setupAdminPlugins()`，执行一次 `setupAppVersionNotification(createAdminAppVersionNotificationPluginOptions())`。

- **开关**由 `src/config.ts` 中的 `automaticallyDetectUpdate` 控制，默认值为 `true`。模板仅在 `import.meta.env.PROD` 为真时启用检测，`pnpm dev` 下不检查。
- **调整检查间隔或提示方式**时，修改 `src/plugins/app.tsx` 返回的选项。例如，用 `interval: 60_000` 将检查间隔设为 1 分钟。模板通过 `showNotification` 提供「稍后再说」和「立即刷新」两个操作，提示与 `@shell/notification` 的站内通知中心相互独立。
- **手动检查**时，在按钮事件中调用 `getHtmlBuildTime()`。它只请求一次，不影响自动检测。

### 自定义更新提示

下面的组件复用 Admin 确认框，卸载时 React 会执行检测函数返回的清理逻辑。在 `src/App.tsx` 的 `AntdProvider` 下挂载一次 `<UpdateCheck />`。

**只保留一处注册。** 改用这个组件时，移除 `src/plugins/index.ts` 中原有的检测调用，以及 `setupAppVersionNotification` 和 `createAdminAppVersionNotificationPluginOptions` 两个导入。

```tsx
import { setupAppVersionNotification } from '@shell/runtime';
import { useEffect } from 'react';

import { globalConfig, showConfirmModal } from '@/config';

export const UpdateCheck = () => {
  useEffect(() => {
    return setupAppVersionNotification({
      baseUrl: import.meta.env.VITE_BASE_URL || '/',
      currentBuildTime: BUILD_TIME,
      enabled: globalConfig.automaticallyDetectUpdate && import.meta.env.PROD,
      onUpdateAvailable({ latestBuildTime, markPromptClosed }) {
        showConfirmModal({
          afterClose: markPromptClosed,
          content: `检测到构建版本 ${latestBuildTime}，是否立即刷新？`,
          onOk: () => window.location.reload(),
          title: '有可用更新'
        });
      }
    });
  }, []);

  return null;
};
```

自定义通知时，取消、超时、点击关闭按钮等所有关闭路径都要调用 `markPromptClosed()`。加载新构建需要整页刷新，站内路由跳转仍会运行原来的 JavaScript。

### 手动检查

在按钮事件中调用下面的函数，展示返回的文案。需要在页面卸载时取消请求，可以传入 `AbortController` 的 `signal`，卸载时调用 `controller.abort()`。

```ts
import { getHtmlBuildTime } from '@shell/runtime';

export async function getBuildStatus(signal?: AbortSignal): Promise<string> {
  try {
    const latest = await getHtmlBuildTime({ baseUrl: import.meta.env.VITE_BASE_URL || '/', signal });

    if (latest === null) return '未获取到构建时间';
    return latest === BUILD_TIME ? '已是最新版本' : `检测到其他版本（${latest}）`;
  } catch {
    return signal?.aborted ? '已取消检查' : '检查失败';
  }
}
```

## API

两个函数和两个类型都从 [`@shell/runtime`](./index.ts) 导入。类型 `SetupAppVersionNotificationOptions` 和 `AppUpdateAvailableContext` 使用 `import type` 导入。

### `setupAppVersionNotification(options)`

接收 `SetupAppVersionNotificationOptions`，返回 `(() => void) | undefined`。`enabled: false` 或没有 `document` 时直接返回 `undefined`，不创建定时器或注册监听。启用时需要浏览器提供 `window`、`fetch` 和 `AbortController`。

| 选项                | 类型                                           | 必填或默认值 | 作用                                                          |
| ------------------- | ---------------------------------------------- | ------------ | ------------------------------------------------------------- |
| `currentBuildTime`  | `string`                                       | 必填         | 当前 JS 的构建标识，通常传 `BUILD_TIME`                       |
| `enabled`           | `boolean`                                      | 必填         | 仅在初始化时判断是否启用                                      |
| `onUpdateAvailable` | `(context: AppUpdateAvailableContext) => void` | 必填         | 读到非空且与当前值不同的构建时间时展示提示                    |
| `baseUrl`           | `string`                                       | `'/'`        | `index.html` 所在目录，保留末尾的斜杠，如 `'/admin/'`         |
| `interval`          | `number`                                       | `180000`     | 定时检查间隔，单位毫秒。启用时传入 `interval <= 0` 会同步抛错 |
| `onError`           | `(error: unknown) => void`                     | 未设置       | 接收检查过程抛出的异常，包括请求或读取响应体时的异常          |

每次启用都会创建独立的检测实例。用 `const stop = setupAppVersionNotification(options)` 保存清理函数。变更配置前先调用 `stop?.()`，再重新注册。

| `AppUpdateAvailableContext` 字段 | 类型         | 含义                                               |
| -------------------------------- | ------------ | -------------------------------------------------- |
| `currentBuildTime`               | `string`     | 初始化时传入的构建时间                             |
| `latestBuildTime`                | `string`     | 从线上 HTML 读到的构建时间。版本回滚也可能触发回调 |
| `markPromptClosed`               | `() => void` | 允许后续检查，提示本身仍由宿主关闭                 |

### `getHtmlBuildTime(options?)`

返回 `Promise<string | null>`。可选参数是一个对象，包含 `baseUrl?: string`（默认值同上）和 `signal?: AbortSignal`（透传给 `fetch`）。`GetHtmlBuildTimeOptions` 未导出。函数只发起一次 GET 请求，地址为 `${baseUrl}index.html?time=${Date.now()}`，不会自动补斜杠。

| 场景                                         | 直接调用                                 | 自动检测                                                                 |
| -------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------ |
| 响应成功且匹配到非空的 `content`             | 返回 `content` 原始字符串                | 仅当两个字符串严格不相等时调用 `onUpdateAvailable`，不解析日期或比较先后 |
| `response.ok` 为 `false`、标签缺失或内容为空 | 返回 `null`                              | 跳过本次更新，不调用 `onError`                                           |
| 请求或读取响应体时抛错                       | Promise 被拒绝，调用方主动中止请求也一样 | 调用可选的 `onError`，等下次事件或周期再试。清理时中止请求不会上报       |

## 设计

默认情况下，`@skyroc/web-admin-vite` 用同一个构建时间定义 JS 常量 `BUILD_TIME`，并在构建时将它写入 `index.html`。这样，已打开的页面无需额外的版本接口就能检测部署变化。

HTML 插件查找字面量 `<head>`，在其后插入 `<meta name="buildTime" content="2026-02-02 00:00:00">`。自定义构建时，让 `currentBuildTime` 与同一次构建的 `content` 一致。读取时取第一个匹配的标签，大小写、空格、属性顺序和双引号都影响匹配。

[`app-update.ts`](./app-update.ts) 为每个实例创建一个 `TaskHub`（来自 `@skyroc/utils/scheduler`）。轮询、`visibilitychange` 和 `focus` 共用同一个检查任务，统一处理并发和清理。宿主通过回调接入提示，runtime 无需依赖 React、路由和国际化。

## 行为约定

| 场景                             | 预期行为                                                                                                                         |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 启动与轮询                       | 启动时不发请求，首次轮询等满一个间隔，避免重复请求刚加载的入口。后续从上一次任务结束时起算，失败也会重新计时                     |
| 页面隐藏，包括在后台加载         | 保留监听，暂停发起新检查。已发出的请求仍可能完成并触发提示                                                                       |
| 页面恢复可见，或可见窗口重新聚焦 | 立即尝试检查，即使首次间隔还没到。检查结束后重新计时。聚焦事件也覆盖一直可见的分屏窗口                                           |
| 多个事件连续触发                 | 同一实例的任务执行期间，其他触发会被跳过，不排队。任务结束后没有固定的去重时间窗                                                 |
| 提示尚未关闭                     | 调用宿主回调前就会阻止后续自动请求。`markPromptClosed()` 只解除限制，不立即检查。下次检查仍可提示同一版本                        |
| 展示提示时出错                   | 同步抛错会传给 `onError`，不会自动解除限制。runtime 不等待回调返回的 Promise。宿主需自行处理异步错误，提示未能展示时也要解除限制 |
| 执行清理函数                     | 停止轮询，移除两个监听，中止在途请求。已打开的提示仍由宿主处理                                                                   |

默认每 3 分钟检查一次。调度器每隔 `Math.floor(interval / 2)` 毫秒判断是否到期，这个间隔限制在 1 到 30 秒之间。到期后要等调度器下一次检查才会执行，实际轮询间隔可能略长。

时间戳查询参数只用于检查请求。建议让服务器或 CDN 在刷新时重新验证入口 HTML，例如设置 `Cache-Control: no-cache`。如果刷新后仍拿到旧页面，可能反复出现更新提示。

## 开发与维护

`@shell/runtime` 是源码别名。在 monorepo 中，它指向 `packages/web/admin/runtime`。生成独立项目时，`create-skyroc` 将它复制到 `src/framework/runtime`。应用内部的导入（`@/*`、`~/*`）留在宿主侧，保证同一份 shell 源码能在两处使用。

| 修改目标                 | 涉及文件                                                                                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 入口地址或构建标记格式   | [`getHtmlBuildTime`](./app-update.ts) 和 `packages/web/admin-vite/src/` 下的 `config.ts`、`plugins/html.ts`                                                                                 |
| 调度频率、触发条件或清理 | [`resolveTickInterval` 和 `setupAppVersionNotification`](./app-update.ts)。新增事件复用原检查任务，注册监听时同步提供清理逻辑                                                               |
| 公开选项或回调           | 更新 [`app-update.ts`](./app-update.ts) 中的接口及使用处，在 [`index.ts`](./index.ts) 导出新增接口，同步两份 README 和 runtime 测试                                                         |
| 开关、提示、刷新或文案   | 宿主的 `src/config.ts`、`src/plugins/index.ts` 和 `src/plugins/app.tsx`。模板使用 `system.update*` 文案，见[中文](../i18n/langs/zh-cn/system.json)和[英文](../i18n/langs/en-us/system.json) |

## 验证

在 Skyroc 仓库根目录运行模块测试和 shell 类型检查。用例位于 `packages/web/admin/__tests__/runtime/app-update.test.ts`。

```bash
pnpm --filter @skyroc/web-admin-shell test runtime
pnpm --filter @skyroc/web-admin-shell typecheck
```

独立项目不包含 shell 测试。安装依赖后，在生成的 Admin 项目根目录运行以下命令。

```bash
pnpm typecheck
pnpm build
pnpm preview
```

打开预览页并保留标签页。在另一个终端再次运行 `pnpm build`，确保两次构建时间不同。切到其他标签页再切回，应出现一条更新提示。点「稍后再说」后重新聚焦，应再次提示。点「立即刷新」，等页面重新加载后再聚焦，同一版本应不再提示。
