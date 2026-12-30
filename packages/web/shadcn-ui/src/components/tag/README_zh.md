# Tag 标签

[English](./README.md) | 简体中文

小型行内标签，用于标记状态、分类或属性。使用 `tailwind-variants` 管理样式。

需要在其他元素的角上附加圆点或数量时，请使用 [`Badge`](../badge/README_zh.md)。

## 使用

```tsx
import { Tag } from '@skyroc/web-ui';

const Demo = () => <Tag>新</Tag>;
```

### 变体

| 变体      | 外观                                         |
| --------- | -------------------------------------------- |
| `solid`   | 以主题色填充背景（默认）                     |
| `pure`    | 页面背景色，中性边框与文字，`color` 不生效   |
| `outline` | 页面背景色，主题色边框与文字                 |
| `soft`    | 淡色背景，主题色文字，无边框                 |
| `ghost`   | 与 `soft` 相同，带主题色边框                 |
| `raw`     | 只有主题色文字，无背景和边框，内边距仍然保留 |

```tsx
<Tag
  color="success"
  variant="soft"
>
  已启用
</Tag>
```

### 形状

| 形状      | 外观         |
| --------- | ------------ |
| `auto`    | 圆角（默认） |
| `rounded` | 两端为半圆   |

### 尺寸

`size` 影响高度、字号、水平内边距，以及图标与文字的间距。

| 尺寸  | 高度 | 字号 |
| ----- | ---- | ---- |
| `xs`  | 14px | 6px  |
| `sm`  | 16px | 8px  |
| `md`  | 18px | 10px |
| `lg`  | 20px | 12px |
| `xl`  | 24px | 14px |
| `2xl` | 28px | 16px |

### 搭配图标

将图标与文字并排放入即可。`size` 不影响图标，请自行设置图标大小。

```tsx
import { Check } from 'lucide-react';

<Tag
  color="success"
  variant="soft"
>
  <Check
    aria-hidden
    className="size-3"
  />
  已认证
</Tag>;
```

### 可移除

`Tag` 没有内置关闭按钮，请自行添加，并在点击时从状态中移除对应的标签。

```tsx
import { X } from 'lucide-react';

{
  tags.map(tag => (
    <Tag
      key={tag}
      size="lg"
      variant="outline"
    >
      {tag}
      <button
        aria-label={`移除 ${tag}`}
        type="button"
        onClick={() => setTags(prev => prev.filter(item => item !== tag))}
      >
        <X className="size-3" />
      </button>
    </Tag>
  ));
}
```

## API

### Tag

同时支持原生 `div` 的属性，这些属性和 `ref` 都会传给根元素。

| 属性        | 类型                                                                                                    | 默认值      | 说明                       |
| ----------- | ------------------------------------------------------------------------------------------------------- | ----------- | -------------------------- |
| `children`  | `ReactNode`                                                                                             | -           | 标签内容                   |
| `color`     | `'primary' \| 'destructive' \| 'success' \| 'warning' \| 'info' \| 'carbon' \| 'secondary' \| 'accent'` | `'primary'` | 主题颜色，对 `pure` 不生效 |
| `variant`   | `'solid' \| 'pure' \| 'outline' \| 'soft' \| 'ghost' \| 'raw'`                                          | `'solid'`   | 外观变体                   |
| `shape`     | `'auto' \| 'rounded'`                                                                                   | `'auto'`    | 圆角形状                   |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                                                         | `'md'`      | 高度、字号、内边距与间距   |
| `className` | `ClassValue`                                                                                            | -           | 标签 class                 |

## 注意事项

- 不要只靠颜色传达状态，请同时在文字中说明。
- `Tag` 渲染为 `div`，不能放在 `<p>` 中。
- 标签高度固定，而文字可以换行。容器较窄时，请加上 `whitespace-nowrap` 让文字保持在一行。
- 可通过 `ConfigProvider` 的 `tag` 统一设置所有标签的 `className`、`color`、`shape`、`size` 和 `variant`。单个标签上的 `className` 会取代全局的 `className`，而不是合并。
