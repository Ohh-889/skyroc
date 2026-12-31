# KeyboardKey 键盘按键

[English](./README.md) | 简体中文

展示键盘按键和快捷键。常见按键会显示为符号，如 `command` 显示为 `⌘`。使用 `tailwind-variants` 管理样式。

该组件只负责展示，不会监听按键。需要可搜索、带快捷键的操作列表时，请使用 [`Command`](../command)。

## 使用

向 `value` 传入单个按键，组合键传入数组。

```tsx
import { KeyboardKey } from '@skyroc/web-ui';

const Demo = () => (
  <div className="flex items-center gap-2">
    <KeyboardKey value="enter" />
    <KeyboardKey value={['meta', 'k']} />
  </div>
);
```

组合键显示在同一个方框中。需要每个按键单独一个方框时，请渲染多个组件。

```tsx
<span className="flex items-center gap-1">
  <KeyboardKey value="ctrl" />
  <KeyboardKey value="k" />
</span>
```

### 符号

`meta`、`alt`、`ctrl` 会随操作系统变化，适合各系统通用的快捷键。

| 值          | 显示为                          | 值           | 显示为 |
| ----------- | ------------------------------- | ------------ | ------ |
| `meta`      | macOS 为 `⌘`，其他系统为 `⊞`    | `delete`     | `⌦`    |
| `alt`       | macOS 为 `⌥`，其他系统为 `alt`  | `capslock`   | `⇪`    |
| `ctrl`      | macOS 为 `⌃`，其他系统为 `ctrl` | `arrowup`    | `↑`    |
| `command`   | `⌘`                             | `arrowdown`  | `↓`    |
| `option`    | `⌥`                             | `arrowleft`  | `←`    |
| `win`       | `⊞`                             | `arrowright` | `→`    |
| `shift`     | `⇧`                             | `home`       | `↖`    |
| `enter`     | `↵`                             | `end`        | `↘`    |
| `escape`    | `⎋`                             | `pageup`     | `⇞`    |
| `tab`       | `⇥`                             | `pagedown`   | `⇟`    |
| `backspace` | `⌫`                             |              |        |

其他值会转为大写显示。设置 `symbolize={false}` 可原样显示，也可以用 `children` 自定义内容。

```tsx
<KeyboardKey
  symbolize={false}
  value="Esc"
/>
```

### 变体

| 变体      | 外观                     |
| --------- | ------------------------ |
| `outline` | 页面背景色加边框（默认） |
| `solid`   | 深色背景                 |
| `ghost`   | 浅灰背景                 |

### 尺寸

| 尺寸  | 高度 | 字号 |
| ----- | ---- | ---- |
| `xs`  | 16px | 8px  |
| `sm`  | 18px | 10px |
| `md`  | 20px | 12px |
| `lg`  | 24px | 14px |
| `xl`  | 28px | 16px |
| `2xl` | 32px | 20px |

### 格式化文本

`useKeyboardKey` 可将同样的规则用于普通文本。

```tsx
import { useKeyboardKey } from '@skyroc/web-ui';

const SaveHint = () => {
  const { getKeyboardKey } = useKeyboardKey();

  return <span title={`${getKeyboardKey('ctrl')} + ${getKeyboardKey('s')}`}>保存</span>;
};
```

## API

### KeyboardKey

同时支持其他原生 `<kbd>` 属性。

| 属性        | 类型                                            | 默认值      | 说明                               |
| ----------- | ----------------------------------------------- | ----------- | ---------------------------------- |
| `value`     | `KbdValue \| KbdValue[]`                        | -           | 单个按键，或组合键的各个按键       |
| `symbolize` | `boolean`                                       | `true`      | 将按键显示为符号，其他值转为大写   |
| `variant`   | `'solid' \| 'outline' \| 'ghost'`               | `'outline'` | 外观                               |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | 尺寸                               |
| `children`  | `ReactNode`                                     | -           | 自定义内容，设置后不再显示 `value` |
| `className` | `ClassValue`                                    | -           | `<kbd>` 的 class                   |

### useKeyboardKey

返回 `getKeyboardKey(value)`（格式化单个按键）和 `isMacOS`。符号表另外导出为 `builtinKeyboardKeyMap`。

## 无障碍

- 屏幕阅读器可能跳过符号，或读得不清楚。没有文字说明该快捷键时，请添加 `aria-label`，如 `aria-label="Command K"`。

## 注意事项

- 操作系统在挂载后才能识别，因此在 macOS 上，`meta`、`alt`、`ctrl` 会先显示为其他系统的形式。
- `ConfigProvider` 的 `keyboardKey` 可统一设置 `className`、`size` 和 `variant`，但只对 `@skyroc/web-ui` 导出的 `Kbd` 生效，其属性与 `KeyboardKey` 相同；`KeyboardKey` 会忽略这些配置。
