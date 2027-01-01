# Notification

[English](./README.md) | 简体中文

admin shell 的站内通知中心：顶栏铃铛和未读角标、下拉面板、提示音，以及浏览器原生通知。

它不关心通知从哪来，WebSocket、SSE、轮询、手动调用最后都走同一个 `add()`。通知只存在内存里，刷新页面就没了。

## 使用

在 antd 的 Provider 里面挂上 `NotificationProvider`：

```tsx
import { NotificationProvider } from '@shell/notification';

import notificationSound from './assets/audio/wechat-style-notification.wav';

<NotificationProvider
  soundUrl={notificationSound}
  onNavigate={link => router.navigate({ href: link })}
>
  <RouterProvider />
</NotificationProvider>;
```

把铃铛放进顶栏：

```tsx
import { NotificationButton } from '@shell/notification';

<WebAdminLayout headerMiddleActions={<NotificationButton className="px-12px" />} />;
```

Provider 下的任意组件都可以发通知：

```tsx
import { useNotificationContext } from '@shell/notification';

const { addNotification, addSuccessNotification } = useNotificationContext();

addSuccessNotification('导出完成', 'orders.xlsx 已生成');

addNotification({
  content: '您的账户在新地点登录',
  priority: 'urgent',
  title: '安全警告',
  type: 'warning'
});
```

给 `NotificationButton` 传了 `onViewAll`，面板底部才会显示「查看全部」。

## 在 React 之外推送

WebSocket、SSE 的回调拿不到 Context。自己创建 store，传给 Provider，推送时直接调它的 `add`：

```ts
// features/notification/store.ts
import { NotificationStore } from '@shell/notification';

let store: NotificationStore | null = null;

export function getAppNotificationStore() {
  store ??= new NotificationStore();

  return store;
}
```

```tsx
<NotificationProvider
  soundUrl={notificationSound}
  store={getAppNotificationStore()}
>
```

```ts
getAppNotificationStore().add({
  content: message.content,
  id: message.msgId,
  title: message.title,
  type: 'message'
});
```

使用外部 store 时：

- `defaultConfig` 传给 `new NotificationStore()`，写在 Provider 上会被忽略。
- `soundUrl` 和各个回调传给 Provider，它会覆盖 store 构造时传入的值。

`apps/ruoyi-plus-fast` 就是这样接的。

## 通知字段

| 字段                      | 必填 | 说明                                                             |
| ------------------------- | ---- | ---------------------------------------------------------------- |
| `title`                   | 是   | 标题                                                             |
| `content`                 | 是   | 正文，面板里只显示一行                                           |
| `type`                    | 是   | `info`、`success`、`warning`、`error`、`message`，决定图标和颜色 |
| `id`                      | 否   | 用来去重，不传则随机生成                                         |
| `priority`                | 否   | `urgent`、`high`、`normal`（默认）、`low`，只影响排序            |
| `link`                    | 否   | 点击通知时打开的地址，面板和浏览器通知都适用                     |
| `icon`                    | 否   | 浏览器通知的图标地址                                             |
| `silent`                  | 否   | 为 `true` 时不响提示音，也不弹浏览器通知                         |
| `showBrowserNotification` | 否   | 为 `false` 时只是不弹浏览器通知                                  |
| `timestamp`               | 否   | 毫秒时间戳，默认当前时间                                         |
| `read`                    | 否   | 默认 `false`                                                     |
| `meta`                    | 否   | 自定义数据，本模块不会读取                                       |

## 配置

初始值用 `defaultConfig` 传入，之后用 `updateConfig()` 修改。修改不会持久化。

| 配置项                       | 默认值  | 说明                                                     |
| ---------------------------- | ------- | -------------------------------------------------------- |
| `soundEnabled`               | `true`  | 播放提示音，还需要传 `soundUrl`                          |
| `browserNotificationEnabled` | `true`  | 弹浏览器通知，还需要用户授权                             |
| `maxNotifications`           | `99`    | 最多保留的条数                                           |
| `doNotDisturb`               | `false` | 在 `doNotDisturbTime` 时段内静音，没设时段则全天静音     |
| `doNotDisturbTime`           | –       | `{ start: '22:00', end: '08:00' }`，本地时间，可以跨午夜 |

## Provider 回调

都是可选的。

| 属性                               | 触发时机                                  |
| ---------------------------------- | ----------------------------------------- |
| `onNavigate`                       | 点击带 `link` 的通知；不传则整页跳转      |
| `onPlaySoundError`                 | 提示音播放失败                            |
| `onBrowserNotificationError`       | 浏览器通知弹出失败                        |
| `onBrowserNotificationUnsupported` | 请求授权时，浏览器不支持 Notification API |
| `onRequestPermissionError`         | 请求授权时抛错                            |

## Context API

`useNotificationContext()` 返回以下内容，在 Provider 之外调用会抛错。

| 名称                                                                                                                        | 说明                                                       |
| --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `notifications`、`unreadCount`、`config`、`notificationPermission`                                                          | 当前状态                                                   |
| `addNotification(input)`                                                                                                    | 添加一条，返回它的 id                                      |
| `addInfoNotification`、`addSuccessNotification`、`addWarningNotification`、`addErrorNotification`、`addMessageNotification` | 快捷方法，参数为 `(title, content, options?)`              |
| `openNotification(id)`                                                                                                      | 标记已读并打开 `link`，等同于在面板里点击                  |
| `markAsRead(id)`、`markAllAsRead()`                                                                                         | 只标记已读                                                 |
| `removeNotification(id)`、`clearReadNotifications()`、`clearAllNotifications()`                                             | 删除                                                       |
| `updateConfig(partial)`                                                                                                     | 修改配置                                                   |
| `requestNotificationPermission()`                                                                                           | 请求浏览器授权，返回的 Promise 结果表示是否已授权          |
| `store`                                                                                                                     | 底层的 `NotificationStore`，方法名更短，如 `add`、`remove` |

## 注意事项

- **推送的消息要带稳定的 `id`。** WebSocket 和 SSE 把同一条消息各推一次时，后到的会被忽略：不响提示音，也不改动先到的那条。不带 `id` 则两条都会显示。通知删除后，相同的 `id` 可以再次添加。
- **免打扰只静音。** 通知仍会进面板，也计入未读。
- **在点击事件里请求授权。** 模块不会自动请求，页面一加载就请求可能被浏览器拦截。
- **用户和页面交互之前，提示音可能播放失败。** 这是浏览器的自动播放限制，不是 bug。
- **用到 `link` 就要传 `onNavigate`。** 不传的话，点击后整页跳转，所有通知都会清空。`link` 也可能是外链，需要在回调里自行处理。
- **超出上限时，丢掉的是排序最靠后的，不是最旧的。** 列表被更高优先级占满时，新来的 `low` 通知会立刻被丢掉，不响提示音，也不弹浏览器通知。

## 开发

`notification-store.ts` 负责全部状态和副作用，不依赖 React；`use-notification.ts` 负责订阅它。面板文案取自 `../i18n/langs` 里的 `notification.*`，相对时间跟随全局的 dayjs 语言。

在 `packages/web/admin` 下运行测试：

```bash
pnpm test notification
```

想看实际效果，打开 `apps/admin-example` 的 `/interaction/notification`。
