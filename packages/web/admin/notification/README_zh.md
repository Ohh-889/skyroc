# Notification

[English](./README.md) | 简体中文 · [API](#api)

Admin Shell 的站内通知中心。用户可以从顶栏铃铛查看未读数，在下拉面板里回看导出结果、审批提醒和站内信。「保存成功」这类即时反馈用 antd 的 `message` 即可。

通知和配置只保存在内存里，刷新页面后重置。宿主应用负责连接服务端、解析推送消息和保存历史记录。

## 使用

`create-skyroc` 生成的 Admin 项目已在 `src/App.tsx` 挂载 `NotificationProvider`，并在 `src/pages/(admin)/layout.tsx` 放好铃铛。

业务页面用 `useNotificationContext()`，独立列表用 `useNotification()`。接入外部推送时[共享同一个 store](#接入-websocket-或-sse)。

### 在业务组件中发通知

```tsx
import { useNotificationContext } from '@shell/notification';
import { Button } from 'antd';

export const NotificationDemo = () => {
  const { addSuccessNotification } = useNotificationContext();

  function handleClick() {
    addSuccessNotification('导出完成', 'orders.xlsx 已生成');
  }

  return <Button onClick={handleClick}>模拟导出完成</Button>;
};
```

如果拿到了 ID 但铃铛没有变化，先检查组件和铃铛是否共用同一个 store，再看[去重、排序与容量](#去重排序与容量)。

### 接入顶栏

自建布局时，在应用的 `AntdProvider`（`src/features/antd/AntdProvider.tsx`）内用 `NotificationProvider` 包住路由。已有 Provider 的页面无需再嵌套一层。

```tsx
import { AdminLayout } from '@shell/layouts';
import { NotificationButton } from '@shell/notification';

<AdminLayout headerMiddleActions={<NotificationButton />} />;
```

### 接入 WebSocket 或 SSE

在客户端创建一个共享实例，在 `src/App.tsx` 中导入它，给现有的 `NotificationProvider` 加上 `store={notificationStore}`。WebSocket 和 SSE 回调都调用下面的 `onMessage`，同一条消息使用相同的 `msgId`。

```ts
// src/features/notification/store.ts
import { NotificationStore } from '@shell/notification';

export const notificationStore = new NotificationStore();

export function onMessage(message: { content: string; msgId: string; title: string }) {
  notificationStore.add({
    content: message.content,
    id: message.msgId,
    title: message.title,
    type: 'message'
  });
}
```

使用外部实例时，`defaultConfig` 只在 `new NotificationStore({ defaultConfig })` 时生效。把 `soundUrl` 和回调传给 Provider，它会覆盖构造时传入的同名选项。

## API

以下接口均从 `@shell/notification` 导入。

[状态](#读取状态) · [操作](#发送与管理通知) · [通知字段](#通知字段) · [组件与选项](#组件与宿主选项) · [配置](#运行时配置) · [Store](#直接操作-store)

### 读取状态

`useNotificationContext()` 读取最近的 `NotificationContext`，缺少 Provider 时抛错。`useNotification(options?)` 可独立使用，省略 `store` 时创建自己的队列。两者均返回 `NotificationContextValue`，包含以下状态和操作。

| 字段                     | 类型                     | 含义                             |
| ------------------------ | ------------------------ | -------------------------------- |
| `notifications`          | `NotificationItem[]`     | 排好序的通知列表                 |
| `unreadCount`            | `number`                 | 列表中的未读数                   |
| `notificationPermission` | `NotificationPermission` | `default`、`granted` 或 `denied` |
| `config`                 | `NotificationConfig`     | 当前配置                         |
| `store`                  | `NotificationStore`      | 当前订阅的实例                   |

### 发送与管理通知

添加方法返回字符串 ID。五个快捷方法都接收 `(title: string, content: string, options?: NotificationShortcutOptions)`。下表中的 `id` 均为字符串，除添加和请求授权外，操作均返回 `void`。

| Hook                              | Store                 | 作用                                               |
| --------------------------------- | --------------------- | -------------------------------------------------- |
| `addNotification(input)`          | `add(input)`          | 按 `AddNotificationInput` 添加通知，返回 ID        |
| `addInfoNotification`             | `addInfo`             | 发送 `info` 通知                                   |
| `addSuccessNotification`          | `addSuccess`          | 发送 `success` 通知                                |
| `addWarningNotification`          | `addWarning`          | 发送 `warning` 通知                                |
| `addErrorNotification`            | `addError`            | 发送 `error` 通知                                  |
| `addMessageNotification`          | `addMessage`          | 发送 `message` 通知                                |
| `openNotification(id)`            | `open(id)`            | 标为已读，有链接时跳转                             |
| `markAsRead(id)`                  | `markAsRead(id)`      | 仅标为已读                                         |
| `markAllAsRead()`                 | `markAllAsRead()`     | 全部标为已读，保留列表                             |
| `removeNotification(id)`          | `remove(id)`          | 删除一条                                           |
| `clearReadNotifications()`        | `clearRead()`         | 删除所有已读通知                                   |
| `clearAllNotifications()`         | `clearAll()`          | 清空列表                                           |
| `updateConfig(patch)`             | `updateConfig(patch)` | 合并 `Partial<NotificationConfig>`，保留未传的字段 |
| `requestNotificationPermission()` | `requestPermission()` | 返回 `Promise<boolean>`，仅授权成功时为 `true`     |

### 通知字段

`AddNotificationInput` 必填 `title`、`content`（均为字符串）和 `type`。`NotificationType` 可选 `info`、`success`、`warning`、`error`、`message`，决定图标和颜色。面板仅显示一行正文。

其余字段均可选，也可作为快捷方法的第三个参数传入。返回列表中的 `NotificationItem` 一定包含 `id`、`read` 和 `timestamp`。

| 字段                                | 类型与用途                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------ |
| `id`                                | `string`，用于去重，省略时自动生成                                                         |
| `read`、`timestamp`                 | `boolean` 和毫秒时间戳 `number`，默认 `false` 和 `Date.now()`                              |
| `priority`                          | `NotificationPriority`，按 `urgent > high > normal > low` 排序，默认按 `normal` 处理       |
| `link`、`icon`                      | 均为字符串，分别指定点击目标和浏览器通知图标地址                                           |
| `silent`、`showBrowserNotification` | 均为布尔值。`silent: true` 关闭两种提醒，`showBrowserNotification: false` 仅关闭浏览器通知 |
| `meta`                              | `Record<string, unknown>`，供业务回调使用                                                  |

### 组件与宿主选项

- `NotificationProvider`（`NotificationProviderProps`）必传 `children`（`ReactNode`）。其余属性与 `useNotification(options?)` 的 `UseNotificationOptions` 相同，可传 `store` 和下方宿主选项。
- `NotificationButton`（`NotificationButtonProps`）从 Context 读取通知，可传 `className`（`string`）、`style`（`CSSProperties`）和 `onViewAll()`。铃铛使用内置面板，不提供替换面板的属性。
- `NotificationPanel`（`NotificationPanelProps`）可单独渲染，必传 `notifications`、`unreadCount`、`onItemClick(id: string)` 和 `onMarkAllRead()`。可选的 `onViewAll()` 控制「查看全部」入口是否显示。

自定义下拉菜单时，直接渲染 `NotificationPanel`。从 `useNotificationContext()` 取出列表和未读数，传入 `onItemClick={openNotification}` 和 `onMarkAllRead={markAllAsRead}`。

`new NotificationStore(options?)` 接收 `NotificationStoreOptions`，所有字段均可选。

| 选项                                                       | 用途                                            |
| ---------------------------------------------------------- | ----------------------------------------------- |
| `defaultConfig`                                            | `Partial<NotificationConfig>`，仅创建实例时合并 |
| `soundUrl`                                                 | 提示音地址，类型为 `string`                     |
| `onNavigate(link: string, notification: NotificationItem)` | 处理面板和浏览器通知的链接                      |
| `onPlaySoundError(error: unknown)`                         | 提示音播放失败                                  |
| `onBrowserNotificationError(error: unknown)`               | 浏览器通知展示失败                              |
| `onRequestPermissionError(error: unknown)`                 | 请求通知权限失败                                |
| `onBrowserNotificationUnsupported()`                       | 请求授权时浏览器不支持通知 API                  |

### 运行时配置

`DEFAULT_NOTIFICATION_CONFIG` 提供默认值。调用 `updateConfig({ soundEnabled: false })` 可关闭当前实例的提示音。

| `NotificationConfig` 字段    | 默认值  | 作用                                                                                        |
| ---------------------------- | ------- | ------------------------------------------------------------------------------------------- |
| `maxNotifications`           | `99`    | 最多保留的条数                                                                              |
| `soundEnabled`               | `true`  | 允许播放提示音                                                                              |
| `browserNotificationEnabled` | `true`  | 允许展示浏览器通知                                                                          |
| `doNotDisturb`               | `false` | 同时暂停两种提醒，保留通知和未读统计                                                        |
| `doNotDisturbTime`           | 未设置  | 开启免打扰后默认全天生效。可传本地时间段，如 `{ start: '22:00', end: '08:00' }`，支持跨午夜 |

### 直接操作 Store

- `getSnapshot()` 返回 `NotificationSnapshot`，含 `notifications`、`unreadCount`、`config` 和 `permission`（对应 Hook 的 `notificationPermission`）。
- `subscribe(listener: () => void)` 返回取消订阅函数。快照变化时用 `getSnapshot()` 读取最新值。
- `syncPermission()` 读取当前授权状态，不弹出授权框。脱离 React 使用时，首次展示浏览器通知前调用一次。
- `setOptions(options: NotificationStoreOptions)` 整体替换音效地址和回调。运行时配置仍用 `updateConfig()`。
- `destroy()` 断开订阅并清空队列，仅在实例不再使用时调用。

## 设计

`NotificationStore` 独立于 React，组件的 `addNotification()` 和外部推送都调用 `store.add()`。底层的 `PriorityQueue` 负责去重、排序和裁剪，只有新加入且保留下来的通知才会触发提醒。

队列变化时，store 重建包含通知列表和未读数的快照。`useNotification` 通过 `useSyncExternalStore` 订阅快照，Provider 再通过 Context 把数据和操作传给铃铛等组件。面板是否展开由铃铛自己管理。

## 行为约定

### 去重、排序与容量

| 情况                               | 结果                                         |
| ---------------------------------- | -------------------------------------------- |
| 队列中已有相同 `id`                | 保留先到的内容，不重复提醒。移除后可再次添加 |
| 优先级相同                         | 时间较新的在前。时间戳相同时，后入队的在前   |
| 标记已读                           | 未读数更新，列表顺序不变                     |
| 超过 `maxNotifications`（默认 99） | 从列表末尾裁剪。调小上限也会立即裁剪         |

**重复投递或入队后立即被裁掉时，`add()` 仍会返回 ID。** 例如队列已被 `urgent` 占满，新来的 `low` 不会显示，也不会响铃或弹窗。

### 提示音与浏览器通知

- 提示音需要 `soundUrl`。用户与页面交互前，浏览器可能阻止播放。
- 浏览器通知需要授权。在按钮点击事件中调用 `requestNotificationPermission()`，模块不会自动申请。

### 已读与跳转

`markAsRead(id)` 只标记已读。点击面板中的通知会调用 `openNotification(id)`，先标记已读，有 `link` 时再跳转。通知移除后，`openNotification(id)` 不再生效，但点击已弹出的浏览器通知仍能打开原链接。

使用 `link` 时，通过 `onNavigate` 区分站内路由和外链。省略回调时会整页跳转，刷新后内存中的通知会丢失。

## 开发与维护

| 要修改的内容                     | 从哪里开始                                                                                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 排序、未读数、提示音或浏览器通知 | [notification-store.ts](./notification-store.ts)                                                       |
| 向组件提供新的操作               | 在 store 实现方法，再通过 [use-notification.ts](./use-notification.ts) 暴露给 Context                  |
| 宿主传入的选项                   | [NotificationProvider.tsx](./NotificationProvider.tsx) 和 [types.ts](./types.ts)                       |
| 铃铛交互、列表样式或类型图标     | [NotificationButton.tsx](./NotificationButton.tsx) 和 [NotificationPanel.tsx](./NotificationPanel.tsx) |
| 面板文案                         | 在 [各语言目录](../i18n/langs) 的 `notification.json` 中同步添加。相对时间跟随 dayjs 全局语言          |
| 对外导出                         | [index.ts](./index.ts)                                                                                 |

- 为了支持服务端渲染，store 构造函数不访问浏览器 API。挂载后再读取浏览器授权，首次播放时再创建音频实例。
- `getSnapshot()` 在两次写入之间返回同一引用，React 依靠引用变化判断是否需要更新。
- store 的公开方法用箭头属性，传给 Context 或订阅者时能保持引用稳定，并保留 `this`。

## 验证

在 `create-skyroc` 生成的独立项目根目录运行 `pnpm typecheck`。将上面的 `NotificationDemo` 放到业务页面，列表为空时点击一次，铃铛应显示 1 条未读。

在 Skyroc 仓库根目录运行模块测试和类型检查。

```bash
pnpm --filter @skyroc/web-admin-shell test notification
pnpm --filter @skyroc/web-admin-shell typecheck
```

在 `apps/admin-example` 的 `/interaction/notification` 页面点击「开启勿扰模式」，再点击「成功通知」。面板应出现新消息，未读数增加，同时不播放提示音、不弹出浏览器通知。
