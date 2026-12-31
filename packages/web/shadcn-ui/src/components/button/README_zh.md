# Button 按钮

[English](./README.md) | 简体中文

用于触发操作，如提交表单、打开对话框。使用 `tailwind-variants` 管理样式。

- **`Button`**：标准按钮，支持变体、颜色、图标和加载状态。
- **`ButtonIcon`**：只显示图标的按钮。
- **`ButtonGroup` / `ButtonGroupText` / `ButtonGroupSeparator`**：将相关的按钮和输入框拼接在一起。

需要保持按下状态时，请使用 [`Toggle`](../toggle)；需要收纳多个操作时，请使用 [`DropdownMenu`](../dropdown-menu)。

## 使用

```tsx
import { Button } from '@skyroc/web-ui';
import { Plus } from 'lucide-react';

const Demo = () => (
  <Button
    color="success"
    leading={<Plus />}
    onClick={() => console.log('create')}
  >
    新建
  </Button>
);
```

### 变体

| 变体      | 外观                                             |
| --------- | ------------------------------------------------ |
| `solid`   | 以主题色填充背景（默认）                         |
| `pure`    | 页面背景色，中性边框，`color` 只影响聚焦轮廓     |
| `plain`   | 页面背景色，中性边框，悬停时边框与文字变为主题色 |
| `outline` | 页面背景色，主题色边框与文字                     |
| `dashed`  | 与 `outline` 相同，边框为虚线                    |
| `soft`    | 淡色背景，无边框                                 |
| `ghost`   | 透明背景，悬停时显示淡色背景                     |
| `link`    | 主题色文字，悬停时显示下划线                     |

`shadow` 对 `ghost` 和 `link` 无效。

### 形状

| 形状      | 外观                         |
| --------- | ---------------------------- |
| `auto`    | 圆角，宽度随内容变化（默认） |
| `rounded` | 两端为半圆，宽度随内容变化   |
| `square`  | 宽高相等，圆角               |
| `circle`  | 宽高相等，圆形               |

### 加载状态

`loading` 会禁用按钮，并在文字前显示加载图标。如果设置了 `leading`，则显示 `leading` 而不是加载图标，此时需要自行传入带动画的图标。

```tsx
<Button loading={saving}>保存</Button>

<Button
  leading={saving ? <Loader className="animate-spin" /> : <Save />}
  loading={saving}
>
  保存
</Button>
```

### 链接

设置 `asChild` 可让链接具有按钮的外观。此时只渲染子元素，`leading`、`trailing` 和加载图标都会被忽略，图标需要写在子元素内。

```tsx
<Button asChild>
  <a href="/docs">
    <BookOpen />
    文档
  </a>
</Button>
```

### 图标按钮

将图标作为 `children` 传入，或通过 `icon` 传入 [Iconify](https://icon-sets.iconify.design/) 图标名。请始终设置 `aria-label`。

```tsx
<ButtonIcon aria-label="关闭">
  <X />
</ButtonIcon>

<ButtonIcon
  aria-label="设置"
  icon="lucide:settings"
/>
```

按钮为正方形，尺寸随 `size` 变化，从 24px（`xs`）到 48px（`2xl`）。设置 `fitContent` 后，按钮会缩小到图标加少量内边距的大小。

```tsx
<ButtonIcon
  aria-label="关闭"
  fitContent
  size="lg"
>
  <X />
</ButtonIcon>
```

### 按钮组

`ButtonGroup` 会去掉直接子元素之间的圆角和边框，将它们拼接在一起。请为按钮组设置 `aria-label`。

```tsx
<ButtonGroup aria-label="播放控制">
  <Button variant="outline">上一个</Button>
  <Button variant="outline">下一个</Button>
</ButtonGroup>
```

没有边框的变体需要在按钮之间放置 `ButtonGroupSeparator`。在纵向按钮组中，需将它的 `orientation` 设为 `horizontal`。

```tsx
<ButtonGroup
  aria-label="审核"
  orientation="vertical"
>
  <Button color="secondary">通过</Button>
  <ButtonGroupSeparator orientation="horizontal" />
  <Button color="secondary">拒绝</Button>
</ButtonGroup>
```

静态文字使用 `ButtonGroupText`，配合 `asChild` 可作为输入框的标签。嵌套的按钮组之间会保留间距，不会拼接。

```tsx
<ButtonGroup aria-label="搜索">
  <ButtonGroup aria-label="关键词">
    <ButtonGroupText asChild>
      <label htmlFor="query">关键词</label>
    </ButtonGroupText>
    <Input id="query" />
  </ButtonGroup>
  <ButtonGroup aria-label="搜索操作">
    <Button variant="pure">搜索</Button>
  </ButtonGroup>
</ButtonGroup>
```

## API

### Button

同时支持原生 `button` 的属性。

| 属性         | 类型                                                                                                    | 默认值      | 说明                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------ |
| `variant`    | `'solid' \| 'pure' \| 'plain' \| 'outline' \| 'dashed' \| 'soft' \| 'ghost' \| 'link'`                  | `'solid'`   | 视觉样式                                               |
| `color`      | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | 主题颜色                                               |
| `size`       | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | 高度、字号与间距                                       |
| `shape`      | `'auto' \| 'rounded' \| 'square' \| 'circle'`                                                           | `'auto'`    | 形状                                                   |
| `shadow`     | `'none' \| 'sm' \| 'md' \| 'lg'`                                                                        | `'sm'`      | 阴影                                                   |
| `fitContent` | `boolean`                                                                                               | `false`     | 尺寸贴合内容，使用较小且四边相等的内边距，不再固定高度 |
| `leading`    | `ReactNode`                                                                                             | -           | 文字前的内容                                           |
| `trailing`   | `ReactNode`                                                                                             | -           | 文字后的内容                                           |
| `loading`    | `boolean`                                                                                               | `false`     | 显示加载状态并禁用按钮                                 |
| `disabled`   | `boolean`                                                                                               | `false`     | 禁用按钮                                               |
| `asChild`    | `boolean`                                                                                               | `false`     | 渲染为子元素，而不是 `button`                          |
| `className`  | `ClassValue`                                                                                            | -           | 按钮的 class                                           |

### ButtonIcon

支持 `Button` 的所有属性，但默认值不同：`variant="ghost"`、`color="accent"`、`shape="square"`。`shape` 为 `auto` 或 `rounded` 时，`fitContent` 默认为 `true`。

| 属性        | 类型                      | 默认值 | 说明                                     |
| ----------- | ------------------------- | ------ | ---------------------------------------- |
| `children`  | `ReactNode`               | -      | 图标元素，优先级高于 `icon`              |
| `icon`      | `string \| IconifyIcon`   | -      | Iconify 图标名或图标数据                 |
| `iconProps` | `Omit<IconProps, 'icon'>` | -      | 传给 `Icon` 的属性，如 `width`、`height` |

### ButtonGroup

同时支持原生 `div` 的属性。

| 属性          | 类型                         | 默认值         | 说明     |
| ------------- | ---------------------------- | -------------- | -------- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 排列方向 |

### ButtonGroupText

同时支持原生 `div` 的属性。

| 属性      | 类型      | 默认值  | 说明                       |
| --------- | --------- | ------- | -------------------------- |
| `asChild` | `boolean` | `false` | 渲染为子元素，而不是 `div` |

### ButtonGroupSeparator

同时支持 `DividerRoot` 除 `size` 外的其他属性。

| 属性          | 类型                         | 默认值       | 说明                               |
| ------------- | ---------------------------- | ------------ | ---------------------------------- |
| `orientation` | `'horizontal' \| 'vertical'` | `'vertical'` | 分隔线方向，与按钮组的排列方向垂直 |
| `decorative`  | `boolean`                    | `true`       | 仅作装饰，对屏幕阅读器隐藏         |

## 注意事项

- 默认不设置 `type`，因此表单内的 `Button` 会提交表单。用于其他操作时请传入 `type="button"`。
- 使用 `asChild` 时，`leading`、`trailing` 和加载图标不会渲染，图标需要写在子元素内。
- 使用 `asChild` 时，`disabled` 和 `loading` 会拦截点击并设置 `aria-disabled`，但链接仍可通过键盘聚焦。
- `loading` 不会替换已设置的 `leading`，此时需要自行传入带动画的图标。
- `ButtonIcon` 的 `loading` 会同时显示加载图标和原图标。请改用 `disabled`，并自行将图标换成带动画的图标。
- `ButtonIcon` 没有文字，必须设置 `aria-label`。
- `ButtonGroup` 不会将 `size` 传给子元素，需要在每个按钮上单独设置。
- `ButtonIcon` 也会读取 `ConfigProvider` 中的 `button` 默认配置，但 `shape` 除外。
