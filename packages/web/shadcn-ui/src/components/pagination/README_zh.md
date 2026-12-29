# Pagination 分页

[English](./README.md) | 简体中文

用于在列表或表格的各页之间切换的按钮组。使用 `tailwind-variants` 管理样式。

有两种使用方式：

- **`Pagination`**：根据 `total` 计算页码并处理翻页，适合大多数场景。
- **`PaginationRoot` / `PaginationContent` / `PaginationItem` / `PaginationPrevious` / `PaginationNext` 等**：自行组合各部分。它们只提供样式，页码计算和点击处理需要自行实现。

## 使用

`total` 是数据总条数，不是页数。页数由 `total` 和 `itemsPerPage` 计算得出。

```tsx
import { Pagination } from '@skyroc/web-ui';

const Demo = () => (
  <Pagination
    showEdges
    itemsPerPage={10}
    total={200}
  />
);
```

### 受控

页码从 1 开始。传入 `page` 和 `onPageChange` 可控制当前页，只需要指定初始页时使用 `defaultPage`。

```tsx
const [page, setPage] = useState(1);

<Pagination
  page={page}
  total={200}
  onPageChange={setPage}
/>;
```

### 页码范围

`siblingCount` 是当前页两侧各显示的页码数量。默认只显示这些页码，设置 `showEdges` 后会始终显示第一页和最后一页，中间省略的部分用省略号表示。

共 20 页，当前为第 10 页时：

| 属性               | 显示的页码       |
| ------------------ | ---------------- |
| 默认               | 9 10 11          |
| `siblingCount={2}` | 8 9 10 11 12     |
| `showEdges`        | 1 … 9 10 11 … 20 |

### 首页和末页按钮

默认显示跳转到第一页和最后一页的按钮，设置 `showFirstLast={false}` 可隐藏。

```tsx
<Pagination
  showFirstLast={false}
  total={200}
/>
```

### 文字与图标

导航按钮默认只显示图标。设置 `firstLabel`、`previousLabel`、`nextLabel` 和 `lastLabel` 可添加文字，传入 `true` 时显示英文，如 “Previous”。文字在小于 `sm` 的屏幕上会隐藏，需要始终显示时请传入元素。

```tsx
<Pagination
  nextIcon={<ArrowRight className="size-4" />}
  nextLabel="下一页"
  previousIcon={<ArrowLeft className="size-4" />}
  previousLabel={<span>上一页</span>}
  total={200}
/>
```

使用 `ellipsisIcon` 可替换省略号。

### 变体

`variant` 设置当前页的样式。

| 变体      | 当前页的外观   |
| --------- | -------------- |
| `pure`    | 中性色边框     |
| `solid`   | 主色背景       |
| `outline` | 主色边框和文字 |
| `soft`    | 浅主色背景     |

设置 `actionAsSelected` 后，导航按钮也会使用该样式。

```tsx
<Pagination
  actionAsSelected
  total={200}
  variant="solid"
/>
```

### 形状

`shape` 默认为 `square`，带有小圆角。使用 `rounded` 可显示为圆形按钮。

### 尺寸

| 尺寸  | 按钮 | 字号 |
| ----- | ---- | ---- |
| `xs`  | 24px | 10px |
| `sm`  | 28px | 12px |
| `md`  | 32px | 14px |
| `lg`  | 36px | 16px |
| `xl`  | 40px | 18px |
| `2xl` | 48px | 20px |

`size` 不影响默认图标，图标固定为 24px。

### 禁用

`disabled` 会禁用所有按钮。位于第一页时，首页和上一页按钮自动禁用；位于最后一页时，下一页和末页按钮自动禁用。

### 传递属性

通过 `itemProps`、`previousProps`、`nextProps` 等可向对应部分传递属性。其中的 `onClick` 在翻页前执行，调用 `event.preventDefault()` 可阻止翻页。

```tsx
<Pagination
  nextProps={{ 'aria-label': '下一页' }}
  previousProps={{ 'aria-label': '上一页' }}
  total={200}
/>
```

### 自定义样式

`className` 作用于根元素 `<nav>`，其他部分使用 `classNames`。

```tsx
<Pagination
  className="flex justify-end"
  classNames={{ button: 'min-w-10', list: 'gap-2' }}
  total={200}
/>
```

### 组合使用

各部分从 `@skyroc/web-ui` 导出。`size`、`variant` 和 `shape` 不通过 context 共享，需要分别传给各部分。

```tsx
import { PaginationContent, PaginationItem, PaginationNext, PaginationPrevious, PaginationRoot } from '@skyroc/web-ui';

const [page, setPage] = useState(1);

<PaginationRoot>
  <PaginationContent>
    <PaginationPrevious
      disabled={page === 1}
      onClick={() => setPage(page - 1)}
    />
    {[1, 2, 3].map(value => (
      <PaginationItem
        isActive={page === value}
        key={value}
        value={value}
        onClick={() => setPage(value)}
      />
    ))}
    <PaginationNext
      disabled={page === 3}
      onClick={() => setPage(page + 1)}
    />
  </PaginationContent>
</PaginationRoot>;
```

## API

### Pagination

同时支持原生 `nav` 的属性，`ref` 指向 `<nav>` 元素。

| 属性                                                       | 类型                                            | 默认值     | 说明                                   |
| ---------------------------------------------------------- | ----------------------------------------------- | ---------- | -------------------------------------- |
| `total`                                                    | `number`                                        | -          | 数据总条数（必填）                     |
| `itemsPerPage`                                             | `number`                                        | `10`       | 每页条数                               |
| `page`                                                     | `number`                                        | -          | 当前页（受控）                         |
| `defaultPage`                                              | `number`                                        | `1`        | 初始页（非受控）                       |
| `onPageChange`                                             | `(page: number) => void`                        | -          | 页码变化时触发                         |
| `siblingCount`                                             | `number`                                        | `1`        | 当前页两侧各显示的页码数量             |
| `showEdges`                                                | `boolean`                                       | `false`    | 是否始终显示第一页和最后一页           |
| `showFirstLast`                                            | `boolean`                                       | `true`     | 是否显示首页和末页按钮                 |
| `disabled`                                                 | `boolean`                                       | `false`    | 是否禁用所有按钮                       |
| `variant`                                                  | `'pure' \| 'solid' \| 'outline' \| 'soft'`      | `'pure'`   | 当前页的样式                           |
| `actionAsSelected`                                         | `boolean`                                       | `false`    | 导航按钮是否使用当前页的样式           |
| `shape`                                                    | `'square' \| 'rounded'`                         | `'square'` | 按钮形状                               |
| `size`                                                     | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`     | 按钮和文字的尺寸                       |
| `firstLabel` / `previousLabel` / `nextLabel` / `lastLabel` | `ReactNode`                                     | -          | 导航按钮的文字，传入 `true` 时显示英文 |
| `firstIcon` / `previousIcon` / `nextIcon` / `lastIcon`     | `ReactNode`                                     | -          | 导航按钮的图标                         |
| `ellipsisIcon`                                             | `ReactNode`                                     | -          | 省略号图标                             |
| `itemProps`                                                | `object`                                        | -          | 所有页码按钮的属性                     |
| `firstProps` / `previousProps` / `nextProps` / `lastProps` | `object`                                        | -          | 导航按钮的属性                         |
| `ellipsisProps`                                            | `object`                                        | -          | 所有省略号的属性                       |
| `contentProps`                                             | `object`                                        | -          | 按钮容器的属性                         |
| `className`                                                | `ClassValue`                                    | -          | 根元素 class                           |
| `classNames`                                               | `PaginationClassNames`                          | -          | 各插槽的 class                         |

### 子组件

| 组件                                                                           | 说明                                                  |
| ------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `PaginationRoot`                                                               | 根元素 `<nav>`                                        |
| `PaginationContent`                                                            | 按钮容器                                              |
| `PaginationItem`                                                               | 页码按钮，`value` 为页码，`isActive` 表示是否为当前页 |
| `PaginationFirst` / `PaginationPrevious` / `PaginationNext` / `PaginationLast` | 导航按钮，支持 `icon`、`label` 和 `actionAsSelected`  |
| `PaginationEllipsis`                                                           | 省略号，支持 `icon`                                   |

各按钮还支持 `size`、`variant`、`shape` 和原生 `button` 的属性。

### classNames 插槽

| Slot               | 对应元素                              |
| ------------------ | ------------------------------------- |
| `root`             | 根元素 `<nav>`，会被 `className` 取代 |
| `list`             | 按钮容器                              |
| `button`           | 页码按钮                              |
| `navigationButton` | 首页、上一页、下一页和末页按钮        |
| `ellipsis`         | 省略号                                |

## 无障碍

- 根元素是名为 “pagination” 的 `<nav>`。页面中有多个分页时，请分别设置 `aria-label`。
- 当前页带有 `aria-current="page"`。
- 按钮的无障碍名称为英文，如 “Page 2”、“Go to next page”。导航按钮的名称可通过 `nextProps` 等属性中的 `aria-label` 修改。
- 不要在 `itemProps` 中设置 `aria-label`，否则所有页码按钮的名称都相同。需要翻译时请使用组合方式。

## 注意事项

- `page` 超出范围时（例如 `total` 变小后），会将最接近的有效页显示为当前页。此时不会触发 `onPageChange`，请自行更新 `page`。
- `total` 为 `0` 时仍显示一页。
- 按钮不会渲染为链接。每页有独立地址时，请在 `onPageChange` 中跳转。
- 可通过 `ConfigProvider` 的 `pagination` 统一设置所有 `Pagination` 的 `className`、`classNames`、`shape`、`showEdges`、`showFirstLast`、`siblingCount`、`size` 和 `variant`，对自行组合的部分不生效。
