# Sonner

English | [简体中文](./README_zh.md)

Global messages, notifications and toasts. Built on [Sonner](https://sonner.emilkowal.ski/).

- **`Sonner`**: the container. Add it to the application once.
- **`message`**: one line of feedback at the top of the page, such as "Saved".
- **`notification`**: a card with a title, description and buttons.
- **`toast`**: the original Sonner API.

For information that stays on the page, use [`Alert`](../alert). For a decision that the user must make, use [`AlertDialog`](../alert-dialog).

## Usage

Render `Sonner` once at the root of the application.

```tsx
import { Sonner } from '@skyroc/web-ui';
import type { ReactNode } from 'react';

const App = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <Sonner />
  </>
);
```

Then call the functions from any client code.

```tsx
import { Button, message } from '@skyroc/web-ui';

const Demo = () => <Button onClick={() => message.success('Saved')}>Save</Button>;
```

### Message

Pass the content, or an object with more options.

```tsx
message.error('Could not save');

message.success({
  content: 'Saved',
  duration: 5000,
  onClose: () => console.log('closed')
});
```

A loading message stays open until it is dismissed. Use the same `key` to replace it.

```tsx
message.loading({ content: 'Saving...', key: 'save' });
message.success({ content: 'Saved', key: 'save' });
```

### Notification

```tsx
notification.info({
  title: 'New version available',
  description: 'Reload the page to update.',
  action: { label: 'Reload', onClick: () => window.location.reload() },
  cancel: { label: 'Later', onClick: () => {} }
});
```

### Promises

`message.promise` and `notification.promise` follow the state of a promise.

```tsx
message.promise(save(), {
  loading: 'Saving...',
  success: 'Saved',
  error: 'Could not save'
});

notification.promise(exportFile(), {
  loading: { title: 'Exporting', description: 'This may take a while' },
  success: file => ({ title: 'Export finished', description: file.name }),
  error: { title: 'Export failed' }
});
```

### Closing

Every function returns an id. Without an id, `dismiss` closes everything of its own kind: `message.dismiss()` does not close notifications.

```tsx
const id = notification.info({ title: 'Syncing', duration: 0 });

notification.dismiss(id);
notification.dismiss();
```

### Defaults

```tsx
message.config({ duration: 2000, maxCount: 3 });
notification.config({ position: 'bottom-right' });
```

## API

### Sonner

Also accepts the other Sonner `Toaster` props, such as `richColors`, `visibleToasts` and `offset`.

| Prop           | Type                            | Default          | Description                                                                        |
| -------------- | ------------------------------- | ---------------- | ---------------------------------------------------------------------------------- |
| `position`     | `Position`                      | `'bottom-right'` | Position of toasts, such as `'top-center'`. Not used by messages and notifications |
| `expand`       | `boolean`                       | `false`          | Always expand the stack of toasts and of notifications                             |
| `closeButton`  | `boolean`                       | `true`           | Show a close button on toasts                                                      |
| `theme`        | `'light' \| 'dark' \| 'system'` | -                | Theme. Follows `next-themes` by default                                            |
| `toastOptions` | `ToastOptions`                  | -                | Default options and `classNames`, for all three kinds                              |

### message methods

`success`, `error`, `warning`, `info` and `loading` accept `(content, duration?, onClose?)` or a `MessageConfig`.

| Method                                     | Description                                                              |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| `message.open(config)`                     | Same as above, with the kind in `type`, `'info'` by default              |
| `message.promise(promise, data, options?)` | Follow a promise. `data` has `loading`, `success`, `error` and `finally` |
| `message.dismiss(id?)`                     | Close one message, or all of them. `destroy` is an alias                 |
| `message.config(options)`                  | Set the default `duration`, `position` and `maxCount`                    |

### MessageConfig

| Field       | Type               | Default        | Description                                       |
| ----------- | ------------------ | -------------- | ------------------------------------------------- |
| `content`   | `ReactNode`        | -              | Content                                           |
| `duration`  | `number`           | `3000`         | Time before closing in ms; `0` keeps it open      |
| `key`       | `string \| number` | -              | Id. An open message with the same key is replaced |
| `icon`      | `ReactNode`        | -              | Custom icon                                       |
| `position`  | `Position`         | `'top-center'` | Position                                          |
| `onClose`   | `() => void`       | -              | Called when the message closes                    |
| `className` | `string`           | -              | Class                                             |
| `style`     | `CSSProperties`    | -              | Inline style                                      |

### notification methods

`success`, `error`, `warning`, `info` and `loading` accept a `NotificationConfig`. `open`, `promise`, `dismiss`, `destroy` and `config` work as for `message`; the states of `promise` are objects with `title` and `description`, and `loading` is required.

### NotificationConfig

Also accepts `icon`, `key`, `onClose`, `className` and `style`, as in `MessageConfig`.

| Field         | Type                        | Default       | Description                                                |
| ------------- | --------------------------- | ------------- | ---------------------------------------------------------- |
| `title`       | `ReactNode`                 | -             | Title                                                      |
| `description` | `ReactNode`                 | -             | Text below the title                                       |
| `action`      | `ActionConfig \| ReactNode` | -             | Main button, as `{ label, onClick, style? }` or an element |
| `cancel`      | `ActionConfig \| ReactNode` | -             | Second button                                              |
| `closeButton` | `boolean`                   | `true`        | Show a close button                                        |
| `duration`    | `number`                    | `4500`        | Time before closing in ms; `0` keeps it open               |
| `position`    | `Position`                  | `'top-right'` | Position                                                   |

## Accessibility

- New items are announced politely, without interrupting the screen reader.
- Items close on their own, so do not make one the only place for important information or actions. Set `duration: 0` if the user needs time to respond.
- `Alt + T` moves the focus to the list. The timer pauses while the pointer is over it.

## Notes

- Without `Sonner` on the page, calls do nothing and show no error.
- `position` and `closeButton` on `Sonner` only affect `toast`. Use `message.config` and `notification.config` for the other two.
- With an `id`, `Sonner` is a separate container that only shows toasts with the same `toasterId`. Messages and notifications need one without an `id`.
- Loading items stay open whatever their `duration` is. Dismiss them, or replace them using the same `key`.
- `className` in `toastOptions` applies to all three kinds. To style only one, use `className` in its own options.
- Clicking `action` or `cancel` closes the notification. Call `event.preventDefault()` in the `onClick` of `action` to keep it open.
- `ConfigProvider` can set `expand`, `position` and `richColors` through `sonner`.
