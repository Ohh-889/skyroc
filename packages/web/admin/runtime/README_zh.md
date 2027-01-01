# Runtime

[English](./README.md) | 简体中文

后台应用的新版本检测：用户开着页面时你发了新版，它会通知应用，由应用提示用户刷新。

## 原理

`@skyroc/web-admin-vite` 会把同一个构建时间写进 JS（`BUILD_TIME`）和 `index.html` 的 `<meta name="buildTime">`。这个函数请求最新的 `index.html` 并比较两者，不一致就说明发了新版。

检查时机：

- 定时检查，默认每 3 分钟一次，页面不可见时暂停；
- 页面重新变为可见时；
- 窗口重新获得焦点时。

页面刚加载时，以及更新提示还开着时，不会检查。

## 使用

```ts
import { setupAppVersionNotification } from '@shell/runtime';

setupAppVersionNotification({
  baseUrl: import.meta.env.VITE_BASE_URL || '/',
  currentBuildTime: BUILD_TIME,
  enabled: import.meta.env.PROD,
  onUpdateAvailable({ markPromptClosed }) {
    // 展示你自己的提示
  }
});
```

| 选项                | 默认值   | 说明                                     |
| ------------------- | -------- | ---------------------------------------- |
| `currentBuildTime`  | 必填     | 当前运行的 JS 的构建时间。               |
| `enabled`           | 必填     | 是否启用检测，通常只在生产环境开启。     |
| `onUpdateAvailable` | 必填     | 发现新版本时调用。                       |
| `baseUrl`           | `'/'`    | `index.html` 所在路径，必须以 `/` 结尾。 |
| `interval`          | `180000` | 定时检查的间隔，单位毫秒。               |
| `onError`           | -        | 检查抛错时调用，比如断网。               |

返回一个清理函数，未启用时返回 `undefined`。普通 SPA 不需要调用它。

另外还导出了 `getHtmlBuildTime({ baseUrl })`，用来读取线上 `index.html` 里的构建时间，读不到时返回 `null`。

## 注意

- 用户关掉提示时要调用 `markPromptClosed()`，否则不会再恢复检查。
- 关掉提示后，下一次检查会再次提示，重新聚焦窗口触发的检查也算。
- 更新时用 `window.location.reload()`。`router.navigate()` 运行的仍是旧 JS。
- `index.html` 要配置 `Cache-Control: no-cache`，否则刷新后可能还是旧页面，提示会反复出现。
