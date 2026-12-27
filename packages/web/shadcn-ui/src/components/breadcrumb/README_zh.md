# Breadcrumb 面包屑

[English](./README.md) | 简体中文

展示当前页面在站点层级中的位置，并提供返回上级页面的链接。使用 `tailwind-variants` 管理样式。

有两种用法：

- **`Breadcrumb`**：传入 `items` 数组，自动渲染完整结构，包括分隔符和可选的省略菜单，适合大多数场景。
- **`BreadcrumbRoot` / `BreadcrumbList` / `BreadcrumbItemContent` / `BreadcrumbLink` / `BreadcrumbPage` / `BreadcrumbSeparator` / `BreadcrumbEllipsis`**：需要完全控制结构时，自行组合各部分。

## 使用

```tsx
import { Breadcrumb } from '@skyroc/web-ui';
import type { BreadcrumbItem } from '@skyroc/web-ui';
import { Home } from 'lucide-react';

const items: BreadcrumbItem[] = [
  {
    href: '/',
    label: '首页',
    leading: <Home />,
    value: 'home'
  },
  {
    href: '/components',
    label: '组件',
    value: 'components'
  },
  {
    label: '面包屑',
    value: 'breadcrumb'
  }
];

const Demo = () => <Breadcrumb items={items} />;
```

设置了 `href` 的条目渲染为链接，未设置的渲染为当前页，并带有 `aria-current="page"`。因此通常只有最后一项不设置 `href`。

### 路由链接

使用 `renderItem` 可以改用路由库的链接组件。条目的 `leading` 和 `trailing` 仍会渲染在其前后。

```tsx
import { Breadcrumb, BreadcrumbLink, BreadcrumbPage } from '@skyroc/web-ui';
import Link from 'next/link';

const Demo = () => (
  <Breadcrumb
    items={items}
    renderItem={item =>
      item.href ? (
        <BreadcrumbLink asChild>
          <Link href={item.href}>{item.label}</Link>
        </BreadcrumbLink>
      ) : (
        <BreadcrumbPage>{item.label}</BreadcrumbPage>
      )
    }
  />
);
```

### 折叠条目

`ellipsis` 会将中间的条目收进下拉菜单，条目数不少于 5 个时才生效。

| 值             | 行为                                                                      |
| -------------- | ------------------------------------------------------------------------- |
| `true`         | 保留第一项和最后两项，折叠其余条目                                        |
| `[start, end]` | 折叠索引从 `start` 到 `end`（不含 `end`）的条目，第一项和最后一项始终保留 |
| `null`         | 不折叠，与不传相同                                                        |

菜单中的条目不会按 `href` 跳转，选中时只会调用 `handleItemClick`，需要在其中处理导航：

```tsx
<Breadcrumb
  ellipsis
  handleItemClick={item => item.href && router.push(item.href)}
  items={items}
/>
```

点击可见条目时也会调用 `handleItemClick`，链接自身的跳转不受影响。

使用 `ellipsisIcon` 可更换图标，使用 `renderEllipsis` 可替换整个菜单：

```tsx
<Breadcrumb
  ellipsis={[1, 3]}
  items={items}
  renderEllipsis={hiddenItems => <span>已隐藏 {hiddenItems.length} 项</span>}
/>
```

### 分隔符

`separator` 会替换默认箭头。它渲染在 `BreadcrumbSeparator` 内，只需传入内容。

```tsx
<Breadcrumb
  items={items}
  separator="/"
/>
```

### 自定义样式

`classNames` 不包含 `link` 和 `page`，这两部分通过 `linkProps` 和 `pageProps` 设置。

```tsx
<Breadcrumb
  classNames={{
    list: 'gap-1',
    separator: 'text-primary'
  }}
  items={items}
  linkProps={{ className: 'hover:text-primary' }}
  pageProps={{ className: 'font-medium' }}
/>
```

### 组合使用

`size` 不通过 context 共享，需要分别传给 Root、List 和每个条目。条目组件名为 `BreadcrumbItemContent`，`BreadcrumbItem` 是 `items` 中条目的类型。

```tsx
<BreadcrumbRoot size="lg">
  <BreadcrumbList size="lg">
    <BreadcrumbItemContent size="lg">
      <BreadcrumbLink href="/">首页</BreadcrumbLink>
    </BreadcrumbItemContent>
    <BreadcrumbSeparator />
    <BreadcrumbItemContent size="lg">
      <BreadcrumbPage>面包屑</BreadcrumbPage>
    </BreadcrumbItemContent>
  </BreadcrumbList>
</BreadcrumbRoot>
```

## API

### Breadcrumb

同时支持原生 `nav` 的属性。

| 属性                    | 类型                                             | 默认值         | 说明                                                  |
| ----------------------- | ------------------------------------------------ | -------------- | ----------------------------------------------------- |
| `items`                 | `BreadcrumbItem[]`                               | 必填           | 要渲染的条目列表                                      |
| `size`                  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`  | `'md'`         | 字号与间距                                            |
| `handleItemClick`       | `(item: T) => void`                              | -              | 点击条目或在省略菜单中选中条目时触发                  |
| `renderItem`            | `(item: T) => ReactNode`                         | -              | 自定义每个条目的渲染                                  |
| `separator`             | `ReactNode`                                      | -              | 分隔符内容，替换默认箭头                              |
| `ellipsis`              | `true \| [number, number] \| null`               | -              | 要折叠的条目                                          |
| `ellipsisIcon`          | `ReactNode`                                      | `<Ellipsis />` | 省略号图标                                            |
| `renderEllipsis`        | `(items: T[]) => ReactNode`                      | -              | 自定义省略部分的渲染，参数为被折叠的条目              |
| `className`             | `ClassValue`                                     | -              | 根元素 class，与 `classNames.root` 同时设置时取代后者 |
| `classNames`            | `Omit<BreadcrumbUi, 'link' \| 'page'>`           | -              | 各 slot 的 class                                      |
| `listProps`             | `BreadcrumbListProps`                            | -              | 传给 `BreadcrumbList` 的属性                          |
| `itemProps`             | `BreadcrumbItemProps`                            | -              | 传给每个 `BreadcrumbItemContent` 的属性               |
| `linkProps`             | `BreadcrumbLinkProps`                            | -              | 传给每个 `BreadcrumbLink` 的属性                      |
| `pageProps`             | `BreadcrumbPageProps`                            | -              | 传给每个 `BreadcrumbPage` 的属性                      |
| `separatorProps`        | `BreadcrumbSeparatorProps`                       | -              | 传给每个 `BreadcrumbSeparator` 的属性                 |
| `ellipsisProps`         | `BreadcrumbEllipsisProps`                        | -              | 传给 `BreadcrumbEllipsis` 的属性                      |
| `ellipsisDropdownProps` | `Omit<DropdownMenuProps, 'children' \| 'items'>` | -              | 传给省略菜单 `DropdownMenu` 的属性                    |

### BreadcrumbItem

同时支持 `BreadcrumbLink` 的属性，如 `target`、`rel`。

| 字段        | 类型         | 默认值 | 说明                            |
| ----------- | ------------ | ------ | ------------------------------- |
| `value`     | `string`     | 必填   | 唯一标识，同时用作 React 的 key |
| `label`     | `ReactNode`  | 必填   | 条目文本                        |
| `href`      | `string`     | -      | 链接地址，未设置时渲染为当前页  |
| `leading`   | `ReactNode`  | -      | 文本前的内容                    |
| `trailing`  | `ReactNode`  | -      | 文本后的内容                    |
| `className` | `ClassValue` | -      | 该条目的链接或当前页的 class    |

### 子组件

| 组件                    | 元素     | 说明                                  |
| ----------------------- | -------- | ------------------------------------- |
| `BreadcrumbRoot`        | `nav`    | 最外层容器，支持 `size`               |
| `BreadcrumbList`        | `ol`     | 条目列表，支持 `size`                 |
| `BreadcrumbItemContent` | `li`     | 单个条目，支持 `size`                 |
| `BreadcrumbLink`        | `a`      | 链接，设置 `asChild` 可渲染为子元素   |
| `BreadcrumbPage`        | `span`   | 当前页                                |
| `BreadcrumbSeparator`   | `li`     | 分隔符，`children` 会替换默认箭头     |
| `BreadcrumbEllipsis`    | `button` | 省略号按钮，`children` 会替换默认图标 |

### classNames 插槽

| Slot        | 对应元素   |
| ----------- | ---------- |
| `root`      | 最外层容器 |
| `list`      | 条目列表   |
| `item`      | 每个条目   |
| `separator` | 每个分隔符 |
| `ellipsis`  | 省略号按钮 |

## 注意事项

- `itemProps.onClick` 会取代内部的点击处理，点击可见条目时不再调用 `handleItemClick`。
- `listProps`、`itemProps`、`separatorProps`、`ellipsisProps` 中的 `className` 会取代 `classNames` 中对应的项，而不是合并。`linkProps`、`pageProps` 中的 `className` 会取代条目自身的 `className`。
- 省略号按钮默认播报为 “More”，可在 `ellipsisProps` 中传入 `aria-label` 修改或翻译。
- `separator` 和 `renderEllipsis` 的内容外层已有 `li`，不要再传入 `li` 或 `BreadcrumbSeparator`。
