# Sonner 消息通知

[English](./README.md) | 简体中文

全局消息、通知和 Toast。基于 [Sonner](https://sonner.emilkowal.ski/) 封装。

- **`Sonner`**：容器，在应用中添加一次。
- **`message`**：页面顶部的单行反馈，如「已保存」。
- **`notification`**：带标题、描述和按钮的卡片。
- **`toast`**：Sonner 的原始 API。

需要让信息一直留在页面上时，请使用 [`Alert`](../alert)；需要用户做出决定时，请使用 [`AlertDialog`](../alert-dialog)。

## 使用

在应用根部渲染一次 `Sonner`。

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

之后即可在任意客户端代码中调用。

```tsx
import { Button, message } from '@skyroc/web-ui';

const Demo = () => <Button onClick={() => message.success('已保存')}>保存</Button>;
```

### 消息

可直接传入内容，也可以传入包含更多选项的对象。

```tsx
message.error('保存失败');

message.success({
  content: '已保存',
  duration: 5000,
  onClose: () => console.log('closed')
});
```

加载消息会一直显示，直到被关闭。使用相同的 `key` 可将其替换。

```tsx
message.loading({ content: '保存中...', key: 'save' });
message.success({ content: '已保存', key: 'save' });
```

### 通知

```tsx
notification.info({
  title: '有新版本',
  description: '刷新页面即可更新。',
  action: { label: '刷新', onClick: () => window.location.reload() },
  cancel: { label: '稍后', onClick: () => {} }
});
```

### Promise

`message.promise` 和 `notification.promise` 会跟随 Promise 的状态变化。

```tsx
message.promise(save(), {
  loading: '保存中...',
  success: '已保存',
  error: '保存失败'
});

notification.promise(exportFile(), {
  loading: { title: '正在导出', description: '可能需要一些时间' },
  success: file => ({ title: '导出完成', description: file.name }),
  error: { title: '导出失败' }
});
```

### 关闭

每个方法都会返回 id。不传 id 时，`dismiss` 会关闭同类的全部内容，例如 `message.dismiss()` 不会关闭通知。

```tsx
const id = notification.info({ title: '同步中', duration: 0 });

notification.dismiss(id);
notification.dismiss();
```

### 默认配置

```tsx
message.config({ duration: 2000, maxCount: 3 });
notification.config({ position: 'bottom-right' });
```

## API

### Sonner

同时支持其他 Sonner `Toaster` 属性，如 `richColors`、`visibleToasts`、`offset`。

| 属性           | 类型                            | 默认值           | 说明                                                |
| -------------- | ------------------------------- | ---------------- | --------------------------------------------------- |
| `position`     | `Position`                      | `'bottom-right'` | Toast 的位置，如 `'top-center'`，对消息和通知不生效 |
| `expand`       | `boolean`                       | `false`          | 始终展开 Toast 和通知的堆叠列表                     |
| `closeButton`  | `boolean`                       | `true`           | Toast 是否显示关闭按钮                              |
| `theme`        | `'light' \| 'dark' \| 'system'` | -                | 主题，默认跟随 `next-themes`                        |
| `toastOptions` | `ToastOptions`                  | -                | 默认选项和 `classNames`，对三种形式都生效           |

### message 方法

`success`、`error`、`warning`、`info`、`loading` 支持 `(content, duration?, onClose?)` 或 `MessageConfig`。

| 方法                                       | 说明                                                                 |
| ------------------------------------------ | -------------------------------------------------------------------- |
| `message.open(config)`                     | 同上，用 `type` 指定类型，默认为 `'info'`                            |
| `message.promise(promise, data, options?)` | 跟随 Promise，`data` 包含 `loading`、`success`、`error` 和 `finally` |
| `message.dismiss(id?)`                     | 关闭一条或全部消息，`destroy` 为别名                                 |
| `message.config(options)`                  | 设置默认的 `duration`、`position` 和 `maxCount`                      |

### MessageConfig

| 字段        | 类型               | 默认值         | 说明                                   |
| ----------- | ------------------ | -------------- | -------------------------------------- |
| `content`   | `ReactNode`        | -              | 内容                                   |
| `duration`  | `number`           | `3000`         | 自动关闭前的毫秒数，`0` 表示不自动关闭 |
| `key`       | `string \| number` | -              | 标识，会替换已打开的同 key 消息        |
| `icon`      | `ReactNode`        | -              | 自定义图标                             |
| `position`  | `Position`         | `'top-center'` | 位置                                   |
| `onClose`   | `() => void`       | -              | 消息关闭时触发                         |
| `className` | `string`           | -              | class                                  |
| `style`     | `CSSProperties`    | -              | 行内样式                               |

### notification 方法

`success`、`error`、`warning`、`info`、`loading` 接收 `NotificationConfig`。`open`、`promise`、`dismiss`、`destroy`、`config` 与 `message` 用法一致；`promise` 的各状态为包含 `title` 和 `description` 的对象，其中 `loading` 必填。

### NotificationConfig

同时支持 `icon`、`key`、`onClose`、`className` 和 `style`，与 `MessageConfig` 相同。

| 字段          | 类型                        | 默认值        | 说明                                             |
| ------------- | --------------------------- | ------------- | ------------------------------------------------ |
| `title`       | `ReactNode`                 | -             | 标题                                             |
| `description` | `ReactNode`                 | -             | 标题下方的文字                                   |
| `action`      | `ActionConfig \| ReactNode` | -             | 主按钮，可传 `{ label, onClick, style? }` 或元素 |
| `cancel`      | `ActionConfig \| ReactNode` | -             | 次要按钮                                         |
| `closeButton` | `boolean`                   | `true`        | 是否显示关闭按钮                                 |
| `duration`    | `number`                    | `4500`        | 自动关闭前的毫秒数，`0` 表示不自动关闭           |
| `position`    | `Position`                  | `'top-right'` | 位置                                             |

## 无障碍

- 新内容以 polite 方式播报，不会打断屏幕阅读器。
- 内容会自动关闭，不要把重要信息或操作只放在这里。用户需要时间响应时，请设置 `duration: 0`。
- 按 `Alt + T` 可将焦点移到列表，指针悬停时会暂停计时。

## 注意事项

- 页面上没有 `Sonner` 时，调用不会显示任何内容，也不会报错。
- `Sonner` 的 `position` 和 `closeButton` 只影响 `toast`，另外两种请使用 `message.config` 和 `notification.config`。
- 设置 `id` 后，`Sonner` 会成为独立容器，只显示 `toasterId` 相同的 Toast。消息和通知需要一个不带 `id` 的 `Sonner`。
- 加载状态的内容无论 `duration` 为何值都不会自动关闭，请手动关闭，或用相同的 `key` 替换。
- `toastOptions` 中的 `className` 对三种形式都生效。只想调整其中一种时，请使用其自身选项中的 `className`。
- 点击 `action` 或 `cancel` 会关闭通知。在 `action` 的 `onClick` 中调用 `event.preventDefault()` 可保持打开。
- `ConfigProvider` 的 `sonner` 可统一设置 `expand`、`position` 和 `richColors`。
