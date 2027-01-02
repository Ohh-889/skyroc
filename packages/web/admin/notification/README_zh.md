# Notification

[English](./README.md) | 简体中文

admin shell 的站内通知中心：顶栏铃铛和未读角标、下拉面板、提示音，以及浏览器原生通知。

它不关心通知从哪来，WebSocket、SSE、轮询、手动调用最后都走同一个 `add()`。通知只存在内存里，刷新页面就没了。

「保存成功」这类对当前操作的即时反馈不要用它，请使用 antd 的 `message` 或 `notification`。本模块也不负责连接服务端和保存历史记录，这两件事由宿主应用处理。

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

## API

字段、配置项和回调的完整定义见 `types.ts`，这里只写类型里看不出来的。

**通知字段**

- 必填的只有 `title`、`content` 和 `type`。
- `type` 决定图标和颜色；`priority` 只影响排序。
- `silent: true` 时不响提示音，也不弹浏览器通知；`showBrowserNotification: false` 只是不弹浏览器通知。
- `content` 在面板里只显示一行。
- `meta` 是自定义数据，本模块不会读取。

**配置**

- 初始值用 `defaultConfig` 传入，之后用 `updateConfig()` 修改。修改不会持久化。
- 默认值见 `DEFAULT_NOTIFICATION_CONFIG`：提示音和浏览器通知开启，免打扰关闭，最多保留 99 条。
- 提示音还需要传 `soundUrl`，浏览器通知还需要用户授权。
- `doNotDisturbTime` 是本地时间，可以跨午夜，如 `{ start: '22:00', end: '08:00' }`。不设时，`doNotDisturb` 全天生效。

**Context**

- `useNotificationContext()` 在 Provider 之外调用会抛错。
- `addSuccessNotification` 等快捷方法的参数为 `(title, content, options?)`。所有添加方法都返回通知的 id。
- `openNotification(id)` 标记已读并打开 `link`，等同于在面板里点击，或点击浏览器通知；`markAsRead(id)` 只标记已读。
- `store` 是底层的 `NotificationStore`，方法名更短，如 `add`、`remove`、`open`。

## 注意事项

- **推送的消息要带稳定的 `id`。** WebSocket 和 SSE 把同一条消息各推一次时，后到的会被忽略：不响提示音，也不改动先到的那条。不带 `id` 则两条都会显示。通知删除后，相同的 `id` 可以再次添加。
- **免打扰只静音。** 通知仍会进面板，也计入未读。
- **在点击事件里请求授权。** 模块不会自动请求，页面一加载就请求可能被浏览器拦截。
- **用户和页面交互之前，提示音可能播放失败。** 这是浏览器的自动播放限制，不是 bug。
- **用到 `link` 就要传 `onNavigate`。** 不传的话，点击后整页跳转，所有通知都会清空。`link` 也可能是外链，需要在回调里自行处理。
- **超出上限时，丢掉的是排序最靠后的，不是最旧的。** 列表被更高优先级占满时，新来的 `low` 通知会立刻被丢掉，不响提示音，也不弹浏览器通知。

## 修改本模块

| 文件                                              | 职责                                    |
| ------------------------------------------------- | --------------------------------------- |
| `notification-store.ts`                           | 全部状态和副作用，不依赖 React          |
| `use-notification.ts`                             | 订阅 store，并为 Context 重命名它的方法 |
| `NotificationProvider.tsx`                        | 把宿主的选项传给 store，并提供 Context  |
| `NotificationButton.tsx`、`NotificationPanel.tsx` | 铃铛和面板                              |
| `types.ts`                                        | 对外的类型                              |

请遵守以下约定：

- 新的状态和副作用写进 store，不要写进 Hook 或组件。
- 不要在 store 的构造函数里访问浏览器 API，服务端渲染时也要能安全创建。
- store 的公开方法保持箭头属性的写法。它们会脱离实例传递，并且需要稳定的引用。
- WebSocket 等连接留在宿主应用里。
- 面板文案取自 `../i18n/langs` 里的 `notification.*`，新增文案时每种语言都要加。相对时间跟随全局的 dayjs 语言。

在 `packages/web/admin` 下运行测试：

```bash
pnpm test notification
```

想看实际效果，打开 `apps/admin-example` 的 `/interaction/notification`。
