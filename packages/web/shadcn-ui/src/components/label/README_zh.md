# Label 标签

[English](./README.md) | 简体中文

表单控件的文字标签，点击后会聚焦或切换对应的控件。基于 [Radix UI Label](https://www.radix-ui.com/primitives/docs/components/label) 封装，使用 `tailwind-variants` 管理样式。

在表单中请使用 `FormField`，它会渲染标签并与字段关联。[`Checkbox`](../checkbox) 和 [`Radio`](../radio) 也可以自带标签。

## 使用

将 `htmlFor` 设为控件的 `id`。

```tsx
import { Input, Label } from '@skyroc/web-ui';

const Demo = () => (
  <div className="flex flex-col gap-2">
    <Label htmlFor="email">邮箱</Label>
    <Input
      id="email"
      type="email"
    />
  </div>
);
```

也可以把原生控件放在标签内，此时不需要 `htmlFor` 和 `id`。

```tsx
<Label className="flex items-center gap-2">
  <input type="checkbox" />
  记住我
</Label>
```

### 必填

`Label` 没有必填相关的属性，请自行添加标记，并在控件上设置 `required`，让辅助技术也能识别。

```tsx
<Label htmlFor="username">
  用户名
  <span
    aria-hidden
    className="ms-1 text-destructive"
  >
    *
  </span>
</Label>
<Input
  required
  id="username"
/>
```

### 禁用

控件禁用时标签会变淡，前提是控件是排在标签**前面**的兄弟元素，并带有 `peer` 类名。`Switch` 已自带该类名。

```tsx
<div className="flex items-center gap-2">
  <Switch
    disabled
    id="notifications"
  />
  <Label htmlFor="notifications">通知</Label>
</div>
```

标签排在控件前面时不会变淡，`Input` 通常就是这样。需要时请自行添加 class。

```tsx
<Label
  className="opacity-70"
  htmlFor="account"
>
  账号
</Label>
<Input
  disabled
  id="account"
/>
```

### 尺寸

`size` 影响字号，建议与控件保持一致。

| 尺寸  | 字号 |
| ----- | ---- |
| `xs`  | 10px |
| `sm`  | 12px |
| `md`  | 14px |
| `lg`  | 16px |
| `xl`  | 18px |
| `2xl` | 20px |

## API

### Label

同时支持其他原生 `<label>` 属性，`ref` 指向 `<label>` 元素。

| 属性        | 类型                                            | 默认值  | 说明                           |
| ----------- | ----------------------------------------------- | ------- | ------------------------------ |
| `htmlFor`   | `string`                                        | -       | 对应控件的 `id`                |
| `children`  | `ReactNode`                                     | -       | 标签内容                       |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | 字号                           |
| `asChild`   | `boolean`                                       | `false` | 渲染为子元素，而不是 `<label>` |
| `className` | `ClassValue`                                    | -       | 标签 class                     |

## 无障碍

- 标签是控件的无障碍名称，请保持简短，提示信息放在单独的描述中。
- `htmlFor` 只对原生表单元素，以及会渲染出这类元素的组件有效，如 `Input`、`Switch`。其他元素请使用 `aria-labelledby`。
- 使用 `asChild` 时，子元素须渲染为 `<label>`，否则不会与控件关联。
- 不要在标签中放置链接或按钮，点击它们不会作用到控件。

## 注意事项

- 双击标签不会选中文字。
- 可通过 `ConfigProvider` 的 `label` 统一设置所有 `Label` 的 `className` 和 `size`，对 `FormField`、`Checkbox`、`Radio` 自带的标签不生效。
