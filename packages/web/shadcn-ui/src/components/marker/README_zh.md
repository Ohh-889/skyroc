# Marker 对话标记

[English](./README.md) | 简体中文

在对话中展示状态、系统提示、带底边的行或带文字的分隔线。使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Marker`**：文字写在 `children` 中，图标传给 `icon`，适合大多数场景。
- **`MarkerRoot` / `MarkerIcon` / `MarkerContent`**：自行组合各部分，例如把标记渲染为链接或按钮。

## 使用

```tsx
import { Marker } from '@skyroc/web-ui';
import { Search } from 'lucide-react';

const Demo = () => (
  <>
    <Marker variant="separator">今天</Marker>
    <Marker icon={<Search />}>已浏览 4 个文件</Marker>
  </>
);
```

### 外观

| `variant`   | 外观                 |
| ----------- | -------------------- |
| `default`   | 行内标记（默认）     |
| `border`    | 行内标记，下方带边线 |
| `separator` | 内容居中，两侧带横线 |

### 状态

内容会变化的进度提示请设置 `role="status"`，以便辅助技术播报。图标对辅助技术隐藏，含义应写在文字中。

```tsx
<Marker
  icon={<Spinner />}
  role="status"
>
  正在运行测试
</Marker>
```

### 链接和按钮

自行组合各部分，并在 `MarkerRoot` 上设置 `asChild`：

```tsx
<MarkerRoot asChild>
  <button
    type="button"
    onClick={onRevert}
  >
    <MarkerIcon>
      <RotateCcw />
    </MarkerIcon>
    <MarkerContent>撤销这次修改</MarkerContent>
  </button>
</MarkerRoot>
```

## API

### Marker

同时支持原生 `div` 的属性。

| 属性           | 类型                                            | 默认值      | 说明                                                  |
| -------------- | ----------------------------------------------- | ----------- | ----------------------------------------------------- |
| `children`     | `ReactNode`                                     | -           | 标记文字                                              |
| `icon`         | `ReactNode`                                     | -           | 文字前的装饰图标                                      |
| `variant`      | `'default' \| 'border' \| 'separator'`          | `'default'` | 布局                                                  |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | 字号、间距与图标尺寸                                  |
| `className`    | `ClassValue`                                    | -           | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`   | `MarkerClassNames`                              | -           | `root`、`icon`、`content` 的 class                    |
| `iconProps`    | `MarkerIconProps`                               | -           | 传给 `MarkerIcon` 的属性                              |
| `contentProps` | `MarkerContentProps`                            | -           | 传给 `MarkerContent` 的属性                           |

### MarkerRoot

支持 `variant`、`size` 和原生 `div` 的属性。

| 属性      | 类型      | 默认值  | 说明                       |
| --------- | --------- | ------- | -------------------------- |
| `asChild` | `boolean` | `false` | 渲染为子元素，而不是 `div` |

`MarkerIcon` 和 `MarkerContent` 支持原生 `span` 的属性。

## 注意事项

- `iconProps`、`contentProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。
- 自带 `size-*` class 的图标（包括 `Spinner`）不会跟随标记的 `size`，需要给 `Spinner` 也传入 `size`。
- 带文字的分隔线不要设置 `role="separator"`，否则其中的文字不会被播报。
- 只有图标的标记请设置 `role="img"` 和 `aria-label`。
