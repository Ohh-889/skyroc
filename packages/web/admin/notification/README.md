# Notification

English | [简体中文](./README_zh.md)

The in-app notification center of the admin shell: a header bell with an unread badge, a dropdown panel, a sound, and native browser notifications.

It does not care where notifications come from. WebSocket, SSE, polling and manual calls all end in the same `add()`. Notifications live in memory only, so a page refresh clears them.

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

## Notification fields

| Field                     | Required | Description                                                                 |
| ------------------------- | -------- | --------------------------------------------------------------------------- |
| `title`                   | Yes      | Title                                                                       |
| `content`                 | Yes      | Body, cut to one line in the panel                                          |
| `type`                    | Yes      | `info`, `success`, `warning`, `error` or `message`; sets the icon and color |
| `id`                      | No       | Used to drop duplicates; random when omitted                                |
| `priority`                | No       | `urgent`, `high`, `normal` (default) or `low`; affects sorting only         |
| `link`                    | No       | Opened when the notification is clicked, in the panel or the browser        |
| `icon`                    | No       | Icon URL of the browser notification                                        |
| `silent`                  | No       | `true` skips both the sound and the browser notification                    |
| `showBrowserNotification` | No       | `false` skips only the browser notification                                 |
| `timestamp`               | No       | Milliseconds; defaults to now                                               |
| `read`                    | No       | Defaults to `false`                                                         |
| `meta`                    | No       | Your own data; never read by this module                                    |

## Configuration

Set the initial values with `defaultConfig` and change them later with `updateConfig()`. Changes are not persisted.

| Option                       | Default | Description                                                          |
| ---------------------------- | ------- | -------------------------------------------------------------------- |
| `soundEnabled`               | `true`  | Play the sound; also needs `soundUrl`                                |
| `browserNotificationEnabled` | `true`  | Show browser notifications; also needs the user's permission         |
| `maxNotifications`           | `99`    | Maximum number kept                                                  |
| `doNotDisturb`               | `false` | Mute during `doNotDisturbTime`, or all day when no time range is set |
| `doNotDisturbTime`           | –       | `{ start: '22:00', end: '08:00' }`, local time; may cross midnight   |

## Provider callbacks

All are optional.

| Prop                               | Called when                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| `onNavigate`                       | A notification with a `link` is clicked; without it the page does a full load |
| `onPlaySoundError`                 | The sound cannot play                                                         |
| `onBrowserNotificationError`       | A browser notification cannot be shown                                        |
| `onBrowserNotificationUnsupported` | Permission is requested in a browser without the Notification API             |
| `onRequestPermissionError`         | The permission request throws                                                 |

## Context API

`useNotificationContext()` returns the following. It throws outside the provider.

| Name                                                                                                                        | Description                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `notifications`, `unreadCount`, `config`, `notificationPermission`                                                          | Current state                                                                                   |
| `addNotification(input)`                                                                                                    | Add one and return its id                                                                       |
| `addInfoNotification`, `addSuccessNotification`, `addWarningNotification`, `addErrorNotification`, `addMessageNotification` | Shortcuts: `(title, content, options?)`                                                         |
| `openNotification(id)`                                                                                                      | Mark as read and open its `link`, same as clicking it in the panel                              |
| `markAsRead(id)`, `markAllAsRead()`                                                                                         | Mark as read only                                                                               |
| `removeNotification(id)`, `clearReadNotifications()`, `clearAllNotifications()`                                             | Remove                                                                                          |
| `updateConfig(partial)`                                                                                                     | Change the configuration                                                                        |
| `requestNotificationPermission()`                                                                                           | Ask for browser permission; resolves to whether it was granted                                  |
| `store`                                                                                                                     | The underlying `NotificationStore`, whose methods have shorter names such as `add` and `remove` |

## Pitfalls

- **Pass a stable `id` for pushed messages.** If WebSocket and SSE deliver the same message, the second one is ignored: no sound, no change to the first. Without an `id` both are shown. Once a notification is removed, its `id` can be added again.
- **Do Not Disturb only mutes.** Notifications still appear in the panel and count as unread.
- **Request permission from a click.** Nothing asks for it automatically, and browsers may block a request made on page load.
- **The sound may fail before the user interacts with the page.** That is browser autoplay policy, not a bug.
- **Pass `onNavigate` if you use `link`.** Without it a click does a full page load, which clears every notification. `link` may also be an external URL, so handle that in your callback.
- **Over the limit, the last in sort order is dropped, not the oldest.** When the list is full of higher priorities, a new `low` notification is dropped at once, with no sound or browser notification.

## Development

`notification-store.ts` holds all state and side effects and does not depend on React; `use-notification.ts` subscribes to it. Panel text comes from `notification.*` in `../i18n/langs`, and the relative time follows the global dayjs locale.

Run the tests in `packages/web/admin`:

```bash
pnpm test notification
```

For a live demo, open `/interaction/notification` in `apps/admin-example`.
