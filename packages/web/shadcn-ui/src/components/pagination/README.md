# Pagination

English | [简体中文](./README_zh.md)

Buttons for moving between the pages of a list or table. Styled with `tailwind-variants`.

There are two ways to use it:

- **`Pagination`**: calculates the pages from `total` and handles page changes. Suitable for most cases.
- **`PaginationRoot` / `PaginationContent` / `PaginationItem` / `PaginationPrevious` / `PaginationNext` ...**: compose the parts yourself. They only provide styles, so calculate the pages and handle clicks yourself.

## Usage

`total` is the number of items, not pages. The number of pages is calculated from `total` and `itemsPerPage`.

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

### Controlled

Pages start at 1. Pass `page` and `onPageChange` to control the current page, or use `defaultPage` to only set the initial one.

```tsx
const [page, setPage] = useState(1);

<Pagination
  page={page}
  total={200}
  onPageChange={setPage}
/>;
```

### Page range

`siblingCount` is the number of pages shown on each side of the current page. By default only these pages are shown; set `showEdges` to always show the first and last pages, with an ellipsis where pages are skipped.

With 20 pages, on page 10:

| Props              | Pages shown      |
| ------------------ | ---------------- |
| Default            | 9 10 11          |
| `siblingCount={2}` | 8 9 10 11 12     |
| `showEdges`        | 1 … 9 10 11 … 20 |

### First and last buttons

Buttons for the first and last pages are shown by default. Set `showFirstLast={false}` to hide them.

```tsx
<Pagination
  showFirstLast={false}
  total={200}
/>
```

### Labels and icons

Navigation buttons only show an icon by default. Set `firstLabel`, `previousLabel`, `nextLabel` and `lastLabel` to add text; `true` shows the English text, such as "Previous". Text is hidden on screens narrower than `sm`. To always show it, pass an element.

```tsx
<Pagination
  nextIcon={<ArrowRight className="size-4" />}
  nextLabel="Next"
  previousIcon={<ArrowLeft className="size-4" />}
  previousLabel={<span>Previous</span>}
  total={200}
/>
```

Use `ellipsisIcon` to replace the ellipsis.

### Variants

`variant` sets the style of the current page.

| Variant   | Current page             |
| --------- | ------------------------ |
| `pure`    | Neutral border           |
| `solid`   | Primary background       |
| `outline` | Primary border and text  |
| `soft`    | Light primary background |

Set `actionAsSelected` to give the navigation buttons the same style.

```tsx
<Pagination
  actionAsSelected
  total={200}
  variant="solid"
/>
```

### Shapes

`shape` is `square` by default, which has slightly rounded corners. Use `rounded` for round buttons.

### Sizes

| Size  | Button | Text |
| ----- | ------ | ---- |
| `xs`  | 24px   | 10px |
| `sm`  | 28px   | 12px |
| `md`  | 32px   | 14px |
| `lg`  | 36px   | 16px |
| `xl`  | 40px   | 18px |
| `2xl` | 48px   | 20px |

`size` does not change the default icons, which are 24px.

### Disabled

`disabled` disables all buttons. The first and previous buttons are disabled on the first page, and the next and last buttons on the last page.

### Part props

Use `itemProps`, `previousProps`, `nextProps` and similar props to pass attributes to a part. `onClick` runs before the page changes; call `event.preventDefault()` in it to stay on the current page.

```tsx
<Pagination
  nextProps={{ 'aria-label': 'Next results' }}
  previousProps={{ 'aria-label': 'Previous results' }}
  total={200}
/>
```

### Styling

`className` applies to the root `<nav>`. Use `classNames` for the other parts.

```tsx
<Pagination
  className="flex justify-end"
  classNames={{ button: 'min-w-10', list: 'gap-2' }}
  total={200}
/>
```

### Composition

The parts are exported from `@skyroc/web-ui`. `size`, `variant` and `shape` are not shared through context, so pass them to each part.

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

Also accepts native `nav` attributes. `ref` points to the `<nav>` element.

| Prop                                                       | Type                                            | Default    | Description                                                |
| ---------------------------------------------------------- | ----------------------------------------------- | ---------- | ---------------------------------------------------------- |
| `total`                                                    | `number`                                        | -          | Number of items (required)                                 |
| `itemsPerPage`                                             | `number`                                        | `10`       | Items on each page                                         |
| `page`                                                     | `number`                                        | -          | Current page (controlled)                                  |
| `defaultPage`                                              | `number`                                        | `1`        | Initial page (uncontrolled)                                |
| `onPageChange`                                             | `(page: number) => void`                        | -          | Called when the page changes                               |
| `siblingCount`                                             | `number`                                        | `1`        | Pages shown on each side of the current page               |
| `showEdges`                                                | `boolean`                                       | `false`    | Always show the first and last pages                       |
| `showFirstLast`                                            | `boolean`                                       | `true`     | Show the first and last buttons                            |
| `disabled`                                                 | `boolean`                                       | `false`    | Disable all buttons                                        |
| `variant`                                                  | `'pure' \| 'solid' \| 'outline' \| 'soft'`      | `'pure'`   | Style of the current page                                  |
| `actionAsSelected`                                         | `boolean`                                       | `false`    | Give navigation buttons the style of the current page      |
| `shape`                                                    | `'square' \| 'rounded'`                         | `'square'` | Button shape                                               |
| `size`                                                     | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`     | Size of the buttons and text                               |
| `firstLabel` / `previousLabel` / `nextLabel` / `lastLabel` | `ReactNode`                                     | -          | Text of a navigation button; `true` shows the English text |
| `firstIcon` / `previousIcon` / `nextIcon` / `lastIcon`     | `ReactNode`                                     | -          | Icon of a navigation button                                |
| `ellipsisIcon`                                             | `ReactNode`                                     | -          | Ellipsis icon                                              |
| `itemProps`                                                | `object`                                        | -          | Props for every page button                                |
| `firstProps` / `previousProps` / `nextProps` / `lastProps` | `object`                                        | -          | Props for a navigation button                              |
| `ellipsisProps`                                            | `object`                                        | -          | Props for every ellipsis                                   |
| `contentProps`                                             | `object`                                        | -          | Props for the button container                             |
| `className`                                                | `ClassValue`                                    | -          | Root class                                                 |
| `classNames`                                               | `PaginationClassNames`                          | -          | Class for each slot                                        |

### Sub-components

| Component                                                                      | Description                                                           |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `PaginationRoot`                                                               | The `<nav>`                                                           |
| `PaginationContent`                                                            | Button container                                                      |
| `PaginationItem`                                                               | Page button; `value` is the page and `isActive` marks the current one |
| `PaginationFirst` / `PaginationPrevious` / `PaginationNext` / `PaginationLast` | Navigation buttons; accept `icon`, `label` and `actionAsSelected`     |
| `PaginationEllipsis`                                                           | Ellipsis; accepts `icon`                                              |

The buttons also accept `size`, `variant`, `shape` and native `button` attributes.

### classNames slots

| Slot               | Element                                |
| ------------------ | -------------------------------------- |
| `root`             | Root `<nav>`; replaced by `className`  |
| `list`             | Button container                       |
| `button`           | Page buttons                           |
| `navigationButton` | First, previous, next and last buttons |
| `ellipsis`         | Ellipsis                               |

## Accessibility

- The root is a `<nav>` named "pagination". When a page has several, give each its own `aria-label`.
- The current page has `aria-current="page"`.
- Buttons are named in English, such as "Page 2" and "Go to next page". Change the names of navigation buttons with `aria-label` in `nextProps` and similar props.
- Do not set `aria-label` in `itemProps`, as every page button would get the same name. To translate them, use composition.

## Notes

- When `page` is out of range, for example after `total` shrinks, the nearest valid page is shown as current. `onPageChange` is not called, so update `page` yourself.
- When `total` is `0`, one page is shown.
- Buttons do not render links. For pages with their own URL, navigate in `onPageChange`.
- `ConfigProvider` can set `className`, `classNames`, `shape`, `showEdges`, `showFirstLast`, `siblingCount`, `size` and `variant` for all `Pagination` components through `pagination`. This does not affect composed parts.
