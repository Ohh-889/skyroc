# Tree 树形控件

[English](./README.md) | 简体中文

展示可展开、可选择的层级数据，如文件目录、组织结构、分类。

- **`Tree`**：根据 `items` 渲染整棵树，满足大多数场景。
- **`TreeVirtualizer`**：只渲染可见的行，适合展开后节点很多的树。基于 [TanStack Virtual](https://tanstack.com/virtual) 实现。
- **`TreeRoot` / `TreeItem`**：需要完全控制结构时，自行组合节点。

## 使用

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
      aria-label="文件"
      defaultExpanded={['src']}
      items={items}
      value={value}
      onValueChange={next => setValue(next as string)}
    />
  );
};
```

`value` 在整棵树中不能重复。不需要控制选中状态时，使用 `defaultValue` 即可。

点击有子节点的节点会展开或收起；点击没有子节点的节点会选中，再次点击则取消选中，`onValueChange` 收到空字符串。设置 `selectionBehavior="replace"` 可保持选中。

### 展开

用 `defaultExpanded` 设置初始展开的节点，或用 `expanded` 和 `onExpandedChange` 控制。`toggleBehavior="single"` 时，展开一个节点会收起其他所有分支，只保留它的上级节点。

```tsx
const [expanded, setExpanded] = useState<string[]>(['src']);

<Tree
  expanded={expanded}
  items={items}
  toggleBehavior="single"
  onExpandedChange={setExpanded}
/>;
```

### 多选

设置 `multiple` 后，`value` 为数组，`onValueChange` 接收完整的新数组。

```tsx
const [value, setValue] = useState<string[]>([]);

<Tree
  multiple
  items={items}
  value={value}
  onValueChange={next => setValue(next as string[])}
/>;
```

### 选择父节点

有子节点的节点默认不能选中。设置 `allowParentSelect` 后可以选中，此时点击会同时选中并展开或收起该节点。

多选时，`bubbleSelect` 会在子节点全部选中后自动选中父节点，取消任一子节点时父节点也会取消。无需同时设置 `allowParentSelect`。`propagateSelect` 则相反：选中父节点会同时选中所有下级节点（包括禁用的），取消时也一并取消，需要同时设置 `allowParentSelect`。

三者一起使用，可让父子节点的选中状态保持一致。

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

### 自定义节点

`renderItem` 会替换每个节点的全部内容，包括箭头。数据中的额外字段可从 `item.data` 读取。缩进仍由节点自身处理。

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

节点内有按钮时，请在 `onClick` 中调用 `event.stopPropagation()`，避免同时选中或展开节点。

### 禁用

在数据项上设置 `disabled` 可禁用该节点，在 `Tree` 上设置则禁用整棵树。`disabledSelect` 和 `disabledToggle` 对整棵树生效，分别只禁用点击选中和点击展开。禁用的节点没有默认样式，可用 `data-[disabled]` 添加。

```tsx
<Tree
  classNames={{ item: 'data-[disabled]:opacity-50' }}
  items={[
    { label: 'README.md', value: 'readme' },
    { disabled: true, label: '.env', value: 'env' }
  ]}
/>
```

### 拦截点击

`onSelect` 和 `onToggle` 在状态变化前触发，调用 `event.preventDefault()` 可阻止变化。`event.detail` 包含节点的 `value`、变化前的 `isSelected` 和 `isExpanded`，以及 `originalEvent`。

```tsx
<Tree
  items={items}
  onSelect={event => {
    if (event.detail.value === 'package.json') event.preventDefault();
  }}
/>
```

点击有子节点的节点时，即使它不能选中，也会触发 `onSelect`。需要响应选中变化时，请使用 `onValueChange`。

### 大量节点

`TreeVirtualizer` 必须设置 `height`，`itemSize` 为每行的高度。行高由内容决定时，设置 `dynamic` 可自动测量。行没有默认布局，需要在 `classNames.item` 中设置。

```tsx
const treeRef = useRef<TreeVirtualizerRef>(null);

<Button onClick={() => treeRef.current?.scrollToValue('src/utils.ts', { align: 'center' })}>定位</Button>

<TreeVirtualizer
  classNames={{ item: 'flex items-center gap-2 data-[selected]:bg-primary/10' }}
  defaultExpanded={['src']}
  height={300}
  items={items}
  itemSize={36}
  virtualizerRef={treeRef}
/>
```

`scrollToValue` 只能定位到上级节点均已展开的节点。

### 尺寸

`size` 设置字号，对 `Tree` 的默认内容还会调整间距。不设置时沿用外层字号。

| 尺寸  | 字号 | 上下内边距 | 间距 |
| ----- | ---- | ---------- | ---- |
| `xs`  | 10px | 4px        | 4px  |
| `sm`  | 12px | 6px        | 6px  |
| `md`  | 14px | 8px        | 8px  |
| `lg`  | 16px | 10px       | 10px |
| `xl`  | 18px | 12px       | 12px |
| `2xl` | 20px | 14px       | 14px |

`TreeVirtualizer` 的行高始终由 `itemSize` 决定。

### 组合子组件

`TreeRoot` 将可见节点以扁平列表传给 `children`，需要为每个 `TreeItem` 传入 `level` 和 `value`。

```tsx
<TreeRoot
  aria-label="文件"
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

同时支持原生 `ul` 的属性，这些属性和 `ref` 会传给根元素。

| 属性                | 类型                                            | 默认值       | 说明                                                                           |
| ------------------- | ----------------------------------------------- | ------------ | ------------------------------------------------------------------------------ |
| `items`             | `TreeItemData[]`                                | -            | 树的数据，必填                                                                 |
| `value`             | `string \| string[]`                            | -            | 选中的值（受控），多选时为数组                                                 |
| `defaultValue`      | `string \| string[]`                            | -            | 初始选中的值（非受控），多选时为数组                                           |
| `onValueChange`     | `(value: string \| string[]) => void`           | -            | 选中变化时触发                                                                 |
| `expanded`          | `string[]`                                      | -            | 展开节点的值（受控）                                                           |
| `defaultExpanded`   | `string[]`                                      | `[]`         | 初始展开节点的值（非受控）                                                     |
| `onExpandedChange`  | `(expanded: string[]) => void`                  | -            | 展开变化时触发                                                                 |
| `multiple`          | `boolean`                                       | `false`      | 是否可选中多个节点                                                             |
| `selectionBehavior` | `'toggle' \| 'replace'`                         | `'toggle'`   | 点击时切换该节点的选中状态，或只选中该节点                                     |
| `toggleBehavior`    | `'multiple' \| 'single'`                        | `'multiple'` | 是否可同时展开多个分支                                                         |
| `allowParentSelect` | `boolean`                                       | `false`      | 是否可选中有子节点的节点                                                       |
| `bubbleSelect`      | `boolean`                                       | `false`      | 子节点全部选中时选中父节点，需要 `multiple`                                    |
| `propagateSelect`   | `boolean`                                       | `false`      | 选中或取消父节点时，同步其所有下级节点，需要 `multiple` 和 `allowParentSelect` |
| `disabled`          | `boolean`                                       | `false`      | 是否禁用整棵树                                                                 |
| `disabledSelect`    | `boolean`                                       | `false`      | 是否禁用点击和按键选中                                                         |
| `disabledToggle`    | `boolean`                                       | `false`      | 是否禁用点击和按键展开、收起                                                   |
| `size`              | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | -            | 字号与间距                                                                     |
| `indentSize`        | `number`                                        | `16`         | 每级缩进，单位为像素                                                           |
| `renderItem`        | `(props) => ReactNode`                          | -            | 自定义节点内容，参数见 [renderItem](#renderitem)                               |
| `onSelect`          | `(event: TreeSelectEvent) => void`              | -            | 点击选中节点前触发，可阻止                                                     |
| `onToggle`          | `(event: TreeToggleEvent) => void`              | -            | 点击展开或收起节点前触发，可阻止                                               |
| `top`               | `ReactNode`                                     | -            | 节点之前的内容                                                                 |
| `bottom`            | `ReactNode`                                     | -            | 节点之后的内容                                                                 |
| `className`         | `ClassValue`                                    | -            | 根元素 class，会取代 `classNames.root`                                         |
| `classNames`        | `TreeClassNames`                                | -            | 各插槽的 class                                                                 |

### TreeItemData

| 字段       | 类型             | 说明                         |
| ---------- | ---------------- | ---------------------------- |
| `value`    | `string`         | 唯一值，必填                 |
| `label`    | `ReactNode`      | 节点内容，必填               |
| `children` | `TreeItemData[]` | 子节点                       |
| `disabled` | `boolean`        | 是否禁用该节点，不影响子节点 |

### renderItem

| 字段              | 类型                              | 说明                                                                               |
| ----------------- | --------------------------------- | ---------------------------------------------------------------------------------- |
| `item`            | `FlattenedItem`                   | 当前节点，包含 `data`、`label`、`value`、`level`（从 1 开始）、`index` 和 `parent` |
| `hasChildren`     | `boolean`                         | 是否有子节点                                                                       |
| `isExpanded`      | `boolean`                         | 是否展开                                                                           |
| `isSelected`      | `boolean`                         | 是否选中                                                                           |
| `isIndeterminate` | `boolean \| undefined`            | 是否只选中了部分下级节点，需配合 `multiple` 和 `bubbleSelect` 使用                 |
| `select`          | `(value: string) => void`         | 选中节点，规则与点击相同                                                           |
| `toggle`          | `(value: string) => void`         | 展开或收起节点                                                                     |
| `flattenItems`    | `FlattenedItem[]`                 | 所有可见节点                                                                       |
| `expanded`        | `string[]`                        | 展开节点的值                                                                       |
| `modelValue`      | `string \| string[] \| undefined` | 选中的值                                                                           |

### TreeVirtualizer

支持上表中 `Tree` 的属性，以及以下属性。原生 `div` 的属性和 `ref` 会传给滚动容器。

| 属性             | 类型                                  | 默认值   | 说明                                                                                     |
| ---------------- | ------------------------------------- | -------- | ---------------------------------------------------------------------------------------- |
| `height`         | `number \| string`                    | -        | 滚动容器高度，必填                                                                       |
| `width`          | `number \| string`                    | `'100%'` | 滚动容器宽度                                                                             |
| `itemSize`       | `number \| (index: number) => number` | `36`     | 行高，单位为像素                                                                         |
| `overscan`       | `number`                              | `5`      | 可见区域外额外渲染的行数                                                                 |
| `dynamic`        | `boolean`                             | `false`  | 测量每行的实际高度，以 `itemSize` 作为预估值                                             |
| `onScroll`       | `(offset: number) => void`            | -        | 滚动时触发，参数为滚动距离                                                               |
| `virtualizerRef` | `Ref<TreeVirtualizerRef>`             | -        | 可访问 `scrollToIndex`、`scrollToValue`、`flattenItems`、`containerRef` 和 `virtualizer` |

### TreeRoot

属性与 `Tree` 相同，但不支持 `renderItem`、`classNames`、`indentSize`、`disabledSelect`、`disabledToggle`、`onSelect` 和 `onToggle`。`children` 必填，为函数，参数包含 `flattenItems`、`expanded`、`modelValue`、`select` 和 `toggle`。

### TreeItem

必须放在 `TreeRoot` 中使用。同时支持原生 `li` 的属性，其中 `onClick` 会取代内置的点击行为；`onKeyDown` 在内置键盘操作之前触发，可用 `event.preventDefault()` 阻止后者。

| 属性             | 类型                                                     | 默认值  | 说明                       |
| ---------------- | -------------------------------------------------------- | ------- | -------------------------- |
| `value`          | `string`                                                 | -       | 节点的值，必填             |
| `level`          | `number`                                                 | -       | 节点层级，从 1 开始，必填  |
| `children`       | `ReactNode \| (props: TreeItemRenderProps) => ReactNode` | -       | 内容，或接收节点状态的函数 |
| `disabled`       | `boolean`                                                | `false` | 是否禁用该节点             |
| `disabledSelect` | `boolean`                                                | `false` | 是否禁用点击选中           |
| `disabledToggle` | `boolean`                                                | `false` | 是否禁用点击展开和收起     |
| `indentSize`     | `number`                                                 | `16`    | 每级缩进，单位为像素       |
| `onSelect`       | `(event: TreeSelectEvent) => void`                       | -       | 点击选中该节点前触发       |
| `onToggle`       | `(event: TreeToggleEvent) => void`                       | -       | 点击展开或收起该节点前触发 |
| `className`      | `ClassValue`                                             | -       | 节点 class                 |

### classNames 插槽

| Slot               | 对应元素                                             |
| ------------------ | ---------------------------------------------------- |
| `root`             | 最外层列表；在 `TreeVirtualizer` 中为内层列表        |
| `item`             | 每个节点                                             |
| `itemIndicator`    | 默认内容中的箭头                                     |
| `virtualContainer` | 滚动容器，仅 `TreeVirtualizer`                       |
| `virtualContent`   | 内层列表，仅 `TreeVirtualizer`，与 `root` 为同一元素 |

可通过 `data-selected`、`data-expanded`、`data-disabled` 和 `data-contains-selected`（有下级节点被选中）按状态设置节点样式。

## 无障碍

- 树的角色为 `tree`，节点的角色为 `treeitem`，并带有层级、展开和选中状态。
- 整棵树只占一个 `Tab` 位：依次优先聚焦上次聚焦的节点、首个选中的节点、首个可用的节点。禁用的节点会被跳过。
- `↑` / `↓` 在可见节点间移动，`Home` / `End` 跳到首个或末个节点。`→` 展开节点或移到首个子节点，`←` 收起节点或移到父节点；从右到左的布局中两者互换。
- `Enter` 和 `Space` 与点击效果相同。在节点内的输入框等控件中按键时，由控件自行处理。
- 请用 `aria-label` 或 `aria-labelledby` 为树设置名称。
- `Tree` 的 `top` 和 `bottom` 渲染在 `<ul>` 中，请传入 `<li role="none">`；在 `TreeVirtualizer` 中则渲染在 `<div>` 中。

## 注意事项

- 缩进通过行内样式 `padding-left` 实现，因此节点上的 `pl-*` 以及 `px-*` 的左侧内边距不生效。
- 可通过 `ConfigProvider` 的 `tree` 统一设置所有 `Tree` 的 `className`、`classNames`、`multiple`、`selectionBehavior`、`toggleBehavior` 等属性，对 `TreeVirtualizer` 和 `TreeRoot` 不生效。
