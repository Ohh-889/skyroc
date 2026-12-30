# Tree

English | [简体中文](./README_zh.md)

Displays nested data that can be expanded and selected, such as file directories, organizations or categories.

- **`Tree`**: renders the whole tree from `items`, enough for most cases.
- **`TreeVirtualizer`**: renders only the visible rows, for trees with many expanded nodes. Built on [TanStack Virtual](https://tanstack.com/virtual).
- **`TreeRoot` / `TreeItem`**: compose the nodes yourself when you need full control over the structure.

## Usage

```tsx
import type { TreeItemData } from '@skyroc/web-ui';
import { Tree } from '@skyroc/web-ui';
import { useState } from 'react';

const items: TreeItemData[] = [
  {
    label: 'src',
    value: 'src',
    children: [
      { label: 'index.ts', value: 'src/index.ts' },
      { label: 'utils.ts', value: 'src/utils.ts' }
    ]
  },
  { label: 'package.json', value: 'package.json' }
];

const Demo = () => {
  const [value, setValue] = useState('');

  return (
    <Tree
      aria-label="Files"
      defaultExpanded={['src']}
      items={items}
      value={value}
      onValueChange={next => setValue(next as string)}
    />
  );
};
```

Every `value` must be unique across the whole tree. Use `defaultValue` if you do not need to control the selection.

Clicking a node with children expands or collapses it. Clicking a node without children selects it, and clicking it again clears the selection, with `onValueChange` receiving an empty string. Set `selectionBehavior="replace"` to keep it selected.

### Expansion

Use `defaultExpanded` for the initial state, or `expanded` and `onExpandedChange` to control it. With `toggleBehavior="single"`, expanding a node collapses every other branch and keeps only its own ancestors open.

```tsx
const [expanded, setExpanded] = useState<string[]>(['src']);

<Tree
  expanded={expanded}
  items={items}
  toggleBehavior="single"
  onExpandedChange={setExpanded}
/>;
```

### Multiple selection

With `multiple`, `value` is an array, and `onValueChange` receives the full new array.

```tsx
const [value, setValue] = useState<string[]>([]);

<Tree
  multiple
  items={items}
  value={value}
  onValueChange={next => setValue(next as string[])}
/>;
```

### Selecting parents

Nodes with children cannot be selected by default. Set `allowParentSelect` to allow it; a click then both selects the node and toggles it.

With `multiple`, `bubbleSelect` selects a parent once all of its children are selected, and deselects it when one of them is deselected. It works without `allowParentSelect`. `propagateSelect` does the reverse: selecting a parent also selects all of its descendants, including disabled ones, and deselecting it deselects them. It requires `allowParentSelect`.

Use all three together for a tree where parents and children stay in sync.

```tsx
<Tree
  allowParentSelect
  bubbleSelect
  multiple
  propagateSelect
  defaultExpanded={['src']}
  items={items}
/>
```

### Custom nodes

`renderItem` replaces the content of every node, including the arrow. Extra fields on your data are available in `item.data`. Indentation is still applied by the node itself.

```tsx
<Tree
  classNames={{ item: 'flex items-center gap-2 py-1 data-[selected]:text-primary' }}
  items={items}
  renderItem={({ hasChildren, isExpanded, item }) => (
    <>
      {hasChildren ? <FolderIcon open={isExpanded} /> : <FileIcon />}
      <span className="truncate">{item.label}</span>
    </>
  )}
/>
```

For buttons inside a node, call `event.stopPropagation()` in `onClick` so that the click does not also select or toggle the node.

### Disabling

Set `disabled` on an item to disable that node, or on `Tree` to disable all of them. `disabledSelect` and `disabledToggle` turn off only selecting or only expanding by click, for the whole tree. Disabled nodes have no default style; use `data-[disabled]` to add one.

```tsx
<Tree
  classNames={{ item: 'data-[disabled]:opacity-50' }}
  items={[
    { label: 'README.md', value: 'readme' },
    { disabled: true, label: '.env', value: 'env' }
  ]}
/>
```

### Intercepting clicks

`onSelect` and `onToggle` run before the state changes. Call `event.preventDefault()` to cancel the change. `event.detail` contains the node's `value`, its `isSelected` and `isExpanded` before the change, and the `originalEvent`.

```tsx
<Tree
  items={items}
  onSelect={event => {
    if (event.detail.value === 'package.json') event.preventDefault();
  }}
/>
```

`onSelect` also runs when a node with children is clicked, even if it cannot be selected. Use `onValueChange` to respond to the selection.

### Large trees

`TreeVirtualizer` requires `height`. `itemSize` is the height of each row. If row heights depend on their content, set `dynamic` to measure them. Its rows have no default layout, so set one in `classNames.item`.

```tsx
const treeRef = useRef<TreeVirtualizerRef>(null);

<Button onClick={() => treeRef.current?.scrollToValue('src/utils.ts', { align: 'center' })}>Locate</Button>

<TreeVirtualizer
  classNames={{ item: 'flex items-center gap-2 data-[selected]:bg-primary/10' }}
  defaultExpanded={['src']}
  height={300}
  items={items}
  itemSize={36}
  virtualizerRef={treeRef}
/>
```

`scrollToValue` only finds nodes whose ancestors are all expanded.

### Sizes

`size` sets the font size and, for the default content of `Tree`, the spacing. Without it, the tree inherits the surrounding font size.

| Size  | Font size | Vertical padding | Gap  |
| ----- | --------- | ---------------- | ---- |
| `xs`  | 10px      | 4px              | 4px  |
| `sm`  | 12px      | 6px              | 6px  |
| `md`  | 14px      | 8px              | 8px  |
| `lg`  | 16px      | 10px             | 10px |
| `xl`  | 18px      | 12px             | 12px |
| `2xl` | 20px      | 14px             | 14px |

In `TreeVirtualizer`, the row height always comes from `itemSize`.

### Compose the parts

`TreeRoot` passes the visible nodes to `children` as a flat list. Pass `level` and `value` to each `TreeItem`.

```tsx
<TreeRoot
  aria-label="Files"
  defaultExpanded={['src']}
  items={items}
>
  {({ flattenItems }) =>
    flattenItems.map(item => (
      <TreeItem
        disabled={item.data.disabled}
        key={item._id}
        level={item.level}
        value={item.value}
      >
        {({ isSelected }) => <span className={isSelected ? 'text-primary' : ''}>{item.label}</span>}
      </TreeItem>
    ))
  }
</TreeRoot>
```

## API

### Tree

Also accepts native `ul` attributes. They are passed to the root element, and so is `ref`.

| Prop                | Type                                            | Default      | Description                                                                                             |
| ------------------- | ----------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------- |
| `items`             | `TreeItemData[]`                                | -            | Required. Tree data                                                                                     |
| `value`             | `string \| string[]`                            | -            | Selected value (controlled); an array with `multiple`                                                   |
| `defaultValue`      | `string \| string[]`                            | -            | Initially selected value (uncontrolled); an array with `multiple`                                       |
| `onValueChange`     | `(value: string \| string[]) => void`           | -            | Called when the selection changes                                                                       |
| `expanded`          | `string[]`                                      | -            | Values of the expanded nodes (controlled)                                                               |
| `defaultExpanded`   | `string[]`                                      | `[]`         | Values of the initially expanded nodes (uncontrolled)                                                   |
| `onExpandedChange`  | `(expanded: string[]) => void`                  | -            | Called when the expanded nodes change                                                                   |
| `multiple`          | `boolean`                                       | `false`      | Allow several nodes to be selected                                                                      |
| `selectionBehavior` | `'toggle' \| 'replace'`                         | `'toggle'`   | Whether a click toggles the node or makes it the only selected one                                      |
| `toggleBehavior`    | `'multiple' \| 'single'`                        | `'multiple'` | Whether several branches can be expanded at once                                                        |
| `allowParentSelect` | `boolean`                                       | `false`      | Allow nodes with children to be selected                                                                |
| `bubbleSelect`      | `boolean`                                       | `false`      | Select a parent when all of its children are selected; requires `multiple`                              |
| `propagateSelect`   | `boolean`                                       | `false`      | Select and deselect descendants together with their parent; requires `multiple` and `allowParentSelect` |
| `disabled`          | `boolean`                                       | `false`      | Disable the whole tree                                                                                  |
| `disabledSelect`    | `boolean`                                       | `false`      | Disable selecting by click or key                                                                       |
| `disabledToggle`    | `boolean`                                       | `false`      | Disable expanding and collapsing by click or key                                                        |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | -            | Font size and spacing                                                                                   |
| `indentSize`        | `number`                                        | `16`         | Indentation per level, in pixels                                                                        |
| `renderItem`        | `(props) => ReactNode`                          | -            | Render the content of each node; see [renderItem](#renderitem)                                          |
| `onSelect`          | `(event: TreeSelectEvent) => void`              | -            | Called before a click selects a node; can be prevented                                                  |
| `onToggle`          | `(event: TreeToggleEvent) => void`              | -            | Called before a click toggles a node; can be prevented                                                  |
| `top`               | `ReactNode`                                     | -            | Content before the nodes                                                                                |
| `bottom`            | `ReactNode`                                     | -            | Content after the nodes                                                                                 |
| `className`         | `ClassValue`                                    | -            | Root class; replaces `classNames.root`                                                                  |
| `classNames`        | `TreeClassNames`                                | -            | Class for each slot                                                                                     |

### TreeItemData

| Field      | Type             | Description                                 |
| ---------- | ---------------- | ------------------------------------------- |
| `value`    | `string`         | Required. Unique value                      |
| `label`    | `ReactNode`      | Required. Content of the node               |
| `children` | `TreeItemData[]` | Child nodes                                 |
| `disabled` | `boolean`        | Disable the node; its children stay enabled |

### renderItem

| Field             | Type                              | Description                                                                         |
| ----------------- | --------------------------------- | ----------------------------------------------------------------------------------- |
| `item`            | `FlattenedItem`                   | Current node, with `data`, `label`, `value`, `level` (from 1), `index` and `parent` |
| `hasChildren`     | `boolean`                         | Whether the node has children                                                       |
| `isExpanded`      | `boolean`                         | Whether the node is expanded                                                        |
| `isSelected`      | `boolean`                         | Whether the node is selected                                                        |
| `isIndeterminate` | `boolean \| undefined`            | Whether only some descendants are selected; use with `multiple` and `bubbleSelect`  |
| `select`          | `(value: string) => void`         | Select a node, following the same rules as a click                                  |
| `toggle`          | `(value: string) => void`         | Expand or collapse a node                                                           |
| `flattenItems`    | `FlattenedItem[]`                 | All visible nodes                                                                   |
| `expanded`        | `string[]`                        | Values of the expanded nodes                                                        |
| `modelValue`      | `string \| string[] \| undefined` | Selected value                                                                      |

### TreeVirtualizer

Accepts the props of `Tree` listed above, plus the following. Native `div` attributes and `ref` are passed to the scroll container.

| Prop             | Type                                  | Default  | Description                                                                               |
| ---------------- | ------------------------------------- | -------- | ----------------------------------------------------------------------------------------- |
| `height`         | `number \| string`                    | -        | Required. Height of the scroll container                                                  |
| `width`          | `number \| string`                    | `'100%'` | Width of the scroll container                                                             |
| `itemSize`       | `number \| (index: number) => number` | `36`     | Row height, in pixels                                                                     |
| `overscan`       | `number`                              | `5`      | Extra rows rendered outside the visible area                                              |
| `dynamic`        | `boolean`                             | `false`  | Measure the height of each row, using `itemSize` as the estimate                          |
| `onScroll`       | `(offset: number) => void`            | -        | Called with the scroll offset                                                             |
| `virtualizerRef` | `Ref<TreeVirtualizerRef>`             | -        | Access `scrollToIndex`, `scrollToValue`, `flattenItems`, `containerRef` and `virtualizer` |

### TreeRoot

Accepts the same props as `Tree`, except `renderItem`, `classNames`, `indentSize`, `disabledSelect`, `disabledToggle`, `onSelect` and `onToggle`. `children` is required: a function that receives `flattenItems`, `expanded`, `modelValue`, `select` and `toggle`.

### TreeItem

Must be used inside `TreeRoot`. Also accepts native `li` attributes; `onClick` replaces the built-in click behavior, while `onKeyDown` runs before the built-in keyboard behavior, which `event.preventDefault()` cancels.

| Prop             | Type                                                     | Default | Description                                    |
| ---------------- | -------------------------------------------------------- | ------- | ---------------------------------------------- |
| `value`          | `string`                                                 | -       | Required. Value of the node                    |
| `level`          | `number`                                                 | -       | Required. Level of the node, starting from 1   |
| `children`       | `ReactNode \| (props: TreeItemRenderProps) => ReactNode` | -       | Content, or a function that receives its state |
| `disabled`       | `boolean`                                                | `false` | Disable the node                               |
| `disabledSelect` | `boolean`                                                | `false` | Disable selecting by click                     |
| `disabledToggle` | `boolean`                                                | `false` | Disable expanding and collapsing by click      |
| `indentSize`     | `number`                                                 | `16`    | Indentation per level, in pixels               |
| `onSelect`       | `(event: TreeSelectEvent) => void`                       | -       | Called before a click selects the node         |
| `onToggle`       | `(event: TreeToggleEvent) => void`                       | -       | Called before a click toggles the node         |
| `className`      | `ClassValue`                                             | -       | Node class                                     |

### classNames slots

| Slot               | Element                                                    |
| ------------------ | ---------------------------------------------------------- |
| `root`             | Outermost list; the inner list in `TreeVirtualizer`        |
| `item`             | Each node                                                  |
| `itemIndicator`    | Arrow of the default content                               |
| `virtualContainer` | Scroll container, `TreeVirtualizer` only                   |
| `virtualContent`   | Inner list, `TreeVirtualizer` only; same element as `root` |

Nodes can be styled by state with `data-selected`, `data-expanded`, `data-disabled` and `data-contains-selected` (a descendant is selected).

## Accessibility

- The tree has the `tree` role and the nodes have the `treeitem` role, with their level, expanded and selected states.
- The tree is a single tab stop: `Tab` moves to the last focused node, or else the first selected or first enabled one. Disabled nodes are skipped.
- `↑` / `↓` move between visible nodes, and `Home` / `End` go to the first or last one. `→` expands a node or moves to its first child; `←` collapses it or moves to its parent. The two are swapped in right-to-left layouts.
- `Enter` and `Space` do the same as a click. Keys pressed in a control inside a node, such as an input, are left to that control.
- Give the tree a name with `aria-label` or `aria-labelledby`.
- In `Tree`, `top` and `bottom` are rendered inside a `<ul>`, so pass an `<li role="none">`. In `TreeVirtualizer` they are inside a `<div>`.

## Notes

- Indentation is an inline `padding-left`, so `pl-*` and the left side of `px-*` on a node have no effect.
- `ConfigProvider` can set defaults such as `className`, `classNames`, `multiple`, `selectionBehavior` and `toggleBehavior` for all `Tree` components through `tree`. This does not affect `TreeVirtualizer` or `TreeRoot`.
