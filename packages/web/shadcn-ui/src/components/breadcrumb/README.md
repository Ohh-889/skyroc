# Breadcrumb

English | [简体中文](./README_zh.md)

Shows where the current page sits in the site hierarchy and links back to its parent pages. Styled with `tailwind-variants`.

There are two ways to use it:

- **`Breadcrumb`**: pass an `items` array and it renders the whole structure, including separators and an optional ellipsis menu. Use this in most cases.
- **`BreadcrumbRoot` / `BreadcrumbList` / `BreadcrumbItemContent` / `BreadcrumbLink` / `BreadcrumbPage` / `BreadcrumbSeparator` / `BreadcrumbEllipsis`**: compose the parts yourself when you need full control over the markup.

## Usage

```tsx
import { Breadcrumb } from '@skyroc/web-ui';
import type { BreadcrumbItem } from '@skyroc/web-ui';
import { Home } from 'lucide-react';

const items: BreadcrumbItem[] = [
  {
    href: '/',
    label: 'Home',
    leading: <Home />,
    value: 'home'
  },
  {
    href: '/components',
    label: 'Components',
    value: 'components'
  },
  {
    label: 'Breadcrumb',
    value: 'breadcrumb'
  }
];

const Demo = () => <Breadcrumb items={items} />;
```

An item with `href` renders as a link. An item without `href` renders as the current page, with `aria-current="page"`, so normally only the last item should omit it.

### Router links

Use `renderItem` to render the links with your router. The item's `leading` and `trailing` are still rendered around the result.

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

### Collapsing items

`ellipsis` moves the middle items into a dropdown menu. It only takes effect when there are at least 5 items.

| Value          | Behavior                                                                                                    |
| -------------- | ----------------------------------------------------------------------------------------------------------- |
| `true`         | Keep the first item and the last two, and collapse the rest                                                 |
| `[start, end]` | Collapse the items from index `start` up to, but not including, `end`; the first and last items always stay |
| `null`         | Do not collapse (same as omitting it)                                                                       |

The items in the menu do not follow their `href`. Selecting one only calls `handleItemClick`, so handle navigation there:

```tsx
<Breadcrumb
  ellipsis
  handleItemClick={item => item.href && router.push(item.href)}
  items={items}
/>
```

`handleItemClick` is also called when a visible item is clicked, in addition to the link's own navigation.

Use `ellipsisIcon` to change the icon, or `renderEllipsis` to replace the whole menu:

```tsx
<Breadcrumb
  ellipsis={[1, 3]}
  items={items}
  renderEllipsis={hiddenItems => <span>{hiddenItems.length} hidden</span>}
/>
```

### Separator

`separator` replaces the default chevron. It is rendered inside `BreadcrumbSeparator`, so pass only the content.

```tsx
<Breadcrumb
  items={items}
  separator="/"
/>
```

### Styling

`classNames` has no `link` or `page` slot. Use `linkProps` and `pageProps` for those.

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

### Composing the parts

`size` is not shared through context, so pass it to the root, list and each item separately. The item part is named `BreadcrumbItemContent`; `BreadcrumbItem` is the type of an entry in `items`.

```tsx
<BreadcrumbRoot size="lg">
  <BreadcrumbList size="lg">
    <BreadcrumbItemContent size="lg">
      <BreadcrumbLink href="/">Home</BreadcrumbLink>
    </BreadcrumbItemContent>
    <BreadcrumbSeparator />
    <BreadcrumbItemContent size="lg">
      <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
    </BreadcrumbItemContent>
  </BreadcrumbList>
</BreadcrumbRoot>
```

## API

### Breadcrumb

Also accepts native `nav` attributes.

| Prop                    | Type                                             | Default        | Description                                                     |
| ----------------------- | ------------------------------------------------ | -------------- | --------------------------------------------------------------- |
| `items`                 | `BreadcrumbItem[]`                               | Required       | Items to render                                                 |
| `size`                  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`  | `'md'`         | Font size and spacing                                           |
| `handleItemClick`       | `(item: T) => void`                              | -              | Called when an item is clicked or selected in the ellipsis menu |
| `renderItem`            | `(item: T) => ReactNode`                         | -              | Custom rendering of each item                                   |
| `separator`             | `ReactNode`                                      | -              | Separator content; replaces the default chevron                 |
| `ellipsis`              | `true \| [number, number] \| null`               | -              | Which items to collapse                                         |
| `ellipsisIcon`          | `ReactNode`                                      | `<Ellipsis />` | Icon of the ellipsis                                            |
| `renderEllipsis`        | `(items: T[]) => ReactNode`                      | -              | Custom rendering of the ellipsis; receives the hidden items     |
| `className`             | `ClassValue`                                     | -              | Root class; replaces `classNames.root` when both are set        |
| `classNames`            | `Omit<BreadcrumbUi, 'link' \| 'page'>`           | -              | Class for each slot                                             |
| `listProps`             | `BreadcrumbListProps`                            | -              | Props passed to `BreadcrumbList`                                |
| `itemProps`             | `BreadcrumbItemProps`                            | -              | Props passed to every `BreadcrumbItemContent`                   |
| `linkProps`             | `BreadcrumbLinkProps`                            | -              | Props passed to every `BreadcrumbLink`                          |
| `pageProps`             | `BreadcrumbPageProps`                            | -              | Props passed to every `BreadcrumbPage`                          |
| `separatorProps`        | `BreadcrumbSeparatorProps`                       | -              | Props passed to every `BreadcrumbSeparator`                     |
| `ellipsisProps`         | `BreadcrumbEllipsisProps`                        | -              | Props passed to `BreadcrumbEllipsis`                            |
| `ellipsisDropdownProps` | `Omit<DropdownMenuProps, 'children' \| 'items'>` | -              | Props passed to the ellipsis `DropdownMenu`                     |

### BreadcrumbItem

Also accepts the props of `BreadcrumbLink`, such as `target` and `rel`.

| Field       | Type         | Default  | Description                                                   |
| ----------- | ------------ | -------- | ------------------------------------------------------------- |
| `value`     | `string`     | Required | Unique identifier, also used as the React key                 |
| `label`     | `ReactNode`  | Required | Item text                                                     |
| `href`      | `string`     | -        | Link address; without it the item renders as the current page |
| `leading`   | `ReactNode`  | -        | Content before the label                                      |
| `trailing`  | `ReactNode`  | -        | Content after the label                                       |
| `className` | `ClassValue` | -        | Class for this item's link or page                            |

### Parts

| Part                    | Element  | Description                                          |
| ----------------------- | -------- | ---------------------------------------------------- |
| `BreadcrumbRoot`        | `nav`    | Outer container; accepts `size`                      |
| `BreadcrumbList`        | `ol`     | List of items; accepts `size`                        |
| `BreadcrumbItemContent` | `li`     | A single item; accepts `size`                        |
| `BreadcrumbLink`        | `a`      | Link; set `asChild` to render as the child element   |
| `BreadcrumbPage`        | `span`   | Current page                                         |
| `BreadcrumbSeparator`   | `li`     | Separator; `children` replace the default chevron    |
| `BreadcrumbEllipsis`    | `button` | Ellipsis button; `children` replace the default icon |

### classNames slots

| Slot        | Element         |
| ----------- | --------------- |
| `root`      | Outer container |
| `list`      | List of items   |
| `item`      | Each item       |
| `separator` | Each separator  |
| `ellipsis`  | Ellipsis button |

## Notes

- `itemProps.onClick` replaces the internal click handler, so `handleItemClick` is no longer called for visible items.
- A `className` in `listProps`, `itemProps`, `separatorProps` or `ellipsisProps` replaces the matching `classNames` entry instead of merging with it. A `className` in `linkProps` or `pageProps` replaces the item's own `className`.
- The ellipsis button is announced as "More". Pass `aria-label` in `ellipsisProps` to change or translate it.
- `separator` and the result of `renderEllipsis` are already wrapped in an `li`, so do not return an `li` or `BreadcrumbSeparator` from them.
