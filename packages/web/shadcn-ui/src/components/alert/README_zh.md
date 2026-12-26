# Alert 提示

[English](./README.md) | 简体中文

在页面中持续展示简短的提示信息，如操作结果、系统状态等。使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Alert`**：传入 `icon`、`title`、`description`，自动渲染完整结构，适合大多数场景。
- **`AlertRoot` / `AlertWrapper` / `AlertTitle` / `AlertDescription`**：需要完全控制结构时，自行组合各部分。

## 使用

```tsx
import { Alert } from '@skyroc/web-ui';
import { CheckCircle2 } from 'lucide-react';

const Demo = () => (
  <Alert
    color="success"
    description="收据已发送至你的邮箱。"
    icon={<CheckCircle2 />}
    title="支付成功"
  />
);
```

### 变体

| 变体      | 外观                                       |
| --------- | ------------------------------------------ |
| `solid`   | 以主题色填充背景                           |
| `pure`    | 页面背景色，中性边框与文字，仅图标使用主题色 |
| `outline` | 页面背景色，主题色边框与文字               |
| `soft`    | 淡色背景，无边框                           |
| `ghost`   | 淡色背景，主题色边框（默认）               |

### 关闭

`Alert` 没有内置关闭按钮，也不管理显示状态。可在 `trailing` 中放置按钮，并自行控制是否渲染。

```tsx
import { Alert, ButtonIcon } from '@skyroc/web-ui';
import { X } from 'lucide-react';
import { useState } from 'react';

const Demo = () => {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <Alert
      color="destructive"
      description="请重新登录。"
      title="会话已过期"
      trailing={
        <ButtonIcon
          aria-label="关闭"
          variant="ghost"
          onClick={() => setVisible(false)}
        >
          <X />
        </ButtonIcon>
      }
    />
  );
};
```

### 自定义样式

```tsx
<Alert
  classNames={{
    description: 'text-muted-foreground',
    root: 'rounded-none',
    title: 'font-bold'
  }}
  description="可在设置中开启。"
  title="新功能上线"
  variant="pure"
/>
```

### 组合使用

`size` 不通过 context 共享，需要分别传给各部分。没有单独的图标组件，直接将图标放在 `AlertRoot` 内即可。

```tsx
<AlertRoot
  color="info"
  size="lg"
>
  <Info className="shrink-0" />
  <AlertWrapper size="lg">
    <AlertTitle size="lg">标题</AlertTitle>
    <AlertDescription size="lg">描述</AlertDescription>
  </AlertWrapper>
</AlertRoot>
```

## API

### Alert

同时支持原生 `div` 的属性。

| 属性               | 类型                                                                                                         | 默认值      | 说明                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------ | ----------- | ----------------------------------------------------- |
| `color`            | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'`       | `'primary'` | 主题颜色                                              |
| `variant`          | `'solid' \| 'pure' \| 'outline' \| 'soft' \| 'ghost'`                                                        | `'ghost'`   | 视觉样式                                              |
| `size`             | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                              | `'md'`      | 字号与间距                                            |
| `title`            | `ReactNode`                                                                                                  | -           | 标题                                                  |
| `description`      | `ReactNode`                                                                                                  | -           | 标题下方的描述                                        |
| `children`         | `ReactNode`                                                                                                  | -           | 描述下方的额外内容                                    |
| `icon`             | `ReactNode`                                                                                                  | -           | 内容前的图标                                          |
| `leading`          | `ReactNode`                                                                                                  | -           | 图标之前的内容                                        |
| `trailing`         | `ReactNode`                                                                                                  | -           | 末尾的内容，如关闭按钮                                |
| `className`        | `ClassValue`                                                                                                 | -           | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`       | `AlertClassNames`                                                                                            | -           | 各 slot 的 class                                      |
| `wrapperProps`     | `AlertWrapperProps`                                                                                          | -           | 传给 `AlertWrapper` 的属性                            |
| `titleProps`       | `AlertTitleProps`                                                                                            | -           | 传给 `AlertTitle` 的属性                              |
| `descriptionProps` | `AlertDescriptionProps`                                                                                      | -           | 传给 `AlertDescription` 的属性                        |

### 子组件

所有子组件都支持原生 `div` 属性以及 `className`、`size`。`AlertRoot` 还支持 `color` 和 `variant`。

### classNames 插槽

| Slot          | 对应元素                            |
| ------------- | ----------------------------------- |
| `root`        | 最外层容器                          |
| `icon`        | 图标                                |
| `wrapper`     | 标题、描述与 `children` 的外层容器  |
| `title`       | 标题                                |
| `description` | 描述                                |

## 注意事项

- `icon` 必须是**单个 React 元素**。它通过 Radix `Slot` 渲染，传入纯文本或多个节点会抛出错误。`leading` 和 `trailing` 没有此限制。
- `AlertClassNames` 类型中还包含 `close` 和 `action`，但目前没有元素使用它们，设置后不会生效。
- `wrapperProps`、`titleProps`、`descriptionProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- 根元素带有 `role="alert"`，提示出现时屏幕阅读器可能会立即播报。非紧急信息可传入 `role="status"`。
