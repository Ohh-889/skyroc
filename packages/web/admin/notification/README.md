# Notification

English | [简体中文](./README_zh.md)

The in-app notification center of the admin shell: a header bell with an unread badge, a dropdown panel, a sound, and native browser notifications.

It does not care where notifications come from. WebSocket, SSE, polling and manual calls all end in the same `add()`. Notifications live in memory only, so a page refresh clears them.

Do not use it for brief feedback on the current action, such as "Saved". Use antd's `message` or `notification` for that. This module does not connect to a server or store history; the host app does both.

## Usage

Mount the provider inside your antd provider:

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

Put the bell in the header:

```tsx
import { NotificationButton } from '@shell/notification';

<WebAdminLayout headerMiddleActions={<NotificationButton className="px-12px" />} />;
```

Send a notification from any component under the provider:

```tsx
import { useNotificationContext } from '@shell/notification';

const { addNotification, addSuccessNotification } = useNotificationContext();

addSuccessNotification('Export finished', 'orders.xlsx is ready');

addNotification({
  content: 'Sign-in from a new location',
  priority: 'urgent',
  title: 'Security alert',
  type: 'warning'
});
```

`NotificationButton` shows a "View all" footer only when you pass `onViewAll`.

## Pushing from outside React

WebSocket and SSE callbacks cannot read context. Create the store yourself, hand it to the provider, and call `add` on it directly:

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

With an external store:

- Pass `defaultConfig` to `new NotificationStore()`. The provider's `defaultConfig` is ignored.
- Pass `soundUrl` and the callbacks to the provider. It overwrites the ones given to the store.

`apps/ruoyi-plus-fast` is wired this way.

## API

`types.ts` is the full reference for fields, options and callbacks. This section covers only what the types do not show.

**Notification fields**

- Only `title`, `content` and `type` are required.
- `type` sets the icon and color. `priority` affects sorting only.
- `silent: true` skips both the sound and the browser notification. `showBrowserNotification: false` skips only the latter.
- `content` is cut to one line in the panel.
- `meta` is your own data. This module never reads it.

**Configuration**

- Set the initial values with `defaultConfig` and change them later with `updateConfig()`. Changes are not persisted.
- The defaults are in `DEFAULT_NOTIFICATION_CONFIG`: sound and browser notifications on, Do Not Disturb off, at most 99 notifications.
- Sound also needs `soundUrl`, and browser notifications also need the user's permission.
- `doNotDisturbTime` is in local time and may cross midnight, such as `{ start: '22:00', end: '08:00' }`. Without it, `doNotDisturb` applies all day.

**Context**

- `useNotificationContext()` throws outside the provider.
- The shortcuts, such as `addSuccessNotification`, take `(title, content, options?)`. Every add method returns the notification's id.
- `openNotification(id)` marks the notification as read and opens its `link`, the same as clicking it in the panel or the browser notification. `markAsRead(id)` only marks it as read.
- `store` is the underlying `NotificationStore`. Its methods have shorter names, such as `add`, `remove` and `open`.

## Pitfalls

- **Pass a stable `id` for pushed messages.** If WebSocket and SSE deliver the same message, the second one is ignored: no sound, no change to the first. Without an `id` both are shown. Once a notification is removed, its `id` can be added again.
- **Do Not Disturb only mutes.** Notifications still appear in the panel and count as unread.
- **Request permission from a click.** Nothing asks for it automatically, and browsers may block a request made on page load.
- **The sound may fail before the user interacts with the page.** That is browser autoplay policy, not a bug.
- **Pass `onNavigate` if you use `link`.** Without it a click does a full page load, which clears every notification. `link` may also be an external URL, so handle that in your callback.
- **Over the limit, the last in sort order is dropped, not the oldest.** When the list is full of higher priorities, a new `low` notification is dropped at once, with no sound or browser notification.

## Changing this module

| File                                              | Responsibility                                                  |
| ------------------------------------------------- | --------------------------------------------------------------- |
| `notification-store.ts`                           | All state and side effects; does not depend on React            |
| `use-notification.ts`                             | Subscribes to the store and renames its methods for the context |
| `NotificationProvider.tsx`                        | Passes host options to the store and provides the context       |
| `NotificationButton.tsx`, `NotificationPanel.tsx` | The bell and the panel                                          |
| `types.ts`                                        | Public types                                                    |

Keep these rules:

- Put new state and side effects in the store, not in the hook or components.
- Do not touch browser APIs in the store's constructor. It must be safe to create during server rendering.
- Keep the store's public methods as arrow fields. They are passed around without their receiver and need stable references.
- Keep connections such as WebSocket in the host app.
- Panel text comes from `notification.*` in `../i18n/langs`; add new text to every language. The relative time follows the global dayjs locale.

Run the tests in `packages/web/admin`:

```bash
pnpm test notification
```

For a live demo, open `/interaction/notification` in `apps/admin-example`.
