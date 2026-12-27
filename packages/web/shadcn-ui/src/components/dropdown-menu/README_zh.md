# DropdownMenu 下拉菜单

[English](./README.md) | 简体中文

点击按钮后在其旁边打开的菜单。基于 [Radix UI Dropdown Menu](https://www.radix-ui.com/primitives/docs/components/dropdown-menu) 封装，使用 `tailwind-variants` 管理样式。

- **`DropdownMenu`**：通过 `items` 渲染菜单，可混合使用普通操作、子菜单、多选组和单选组。
- **`DropdownMenuCheckbox`**：只有一个多选组的菜单。
- **`DropdownMenuRadio`**：只有一个单选组的菜单。

需要右键点击某个区域打开菜单时，请使用 [`ContextMenu`](../context-menu)。

## 使用

`children` 是触发元素，通常为按钮，必须是单个 React 元素，且能接收 `ref` 和 DOM 属性。

```tsx
import { Button, DropdownMenu } from '@skyroc/web-ui';

const Demo = () => (
  <DropdownMenu
    items={[
      { label: '文件', type: 'label' },
      { label: '重命名', onSelect: () => console.log('rename') },
      { label: '复制', shortcut: ['meta', 'c'] },
      { type: 'separator' },
      { disabled: true, label: '删除' }
    ]}
  >
    <Button>操作</Button>
  </DropdownMenu>
);
```

不写 `type` 时为普通菜单项。`shortcut` 仅用于显示，快捷键需要自行绑定。

在组件外声明 `items` 时，请标注类型 `DropdownMenuOptionData[]`，以便正确推断 `type`。

### 位置

菜单默认在触发元素下方居中打开，可通过 `contentProps` 的 `side`、`align` 和 `sideOffset` 调整。空间不足时会翻转到另一侧。`showArrow` 用于显示指向触发元素的箭头。

```tsx
<DropdownMenu
  contentProps={{ align: 'start', showArrow: true, side: 'right' }}
  items={[{ label: '重命名' }, { label: '复制' }]}
>
  <Button>操作</Button>
</DropdownMenu>
```

### 受控

菜单默认自行管理打开状态，传入 `open` 和 `onOpenChange` 可进行控制。

```tsx
const [open, setOpen] = useState(false);

<DropdownMenu
  items={[{ label: '重命名' }, { label: '复制' }]}
  open={open}
  onOpenChange={setOpen}
>
  <Button>{open ? '关闭' : '打开'}</Button>
</DropdownMenu>;
```

### 子菜单

子菜单可以多层嵌套，但其中不能放多选组和单选组。

```tsx
<DropdownMenu
  items={[
    { label: '打开' },
    {
      label: '分享',
      type: 'sub',
      children: [{ label: '邮件' }, { label: '更多', type: 'sub', children: [{ label: '短信' }] }]
    }
  ]}
>
  <Button>操作</Button>
</DropdownMenu>
```

### 图标

`leading` 显示在文字之前，`trailing` 显示在文字之后。图标大小需要自行设置。

```tsx
<DropdownMenu
  items={[
    { label: '复制', leading: <Copy className="size-4" /> },
    { label: '删除', leading: <Trash className="size-4" /> }
  ]}
>
  <Button>操作</Button>
</DropdownMenu>
```

### 多选组与单选组

两者都是受控的：多选组使用 `checks` 和 `onChecksChange`，单选组使用 `value` 和 `onValueChange`。`children` 中也可以放标题和分隔线。

```tsx
const [checks, setChecks] = useState(['toolbar']);
const [sort, setSort] = useState('name');

<DropdownMenu
  items={[
    {
      type: 'checkbox',
      checks,
      onChecksChange: setChecks,
      children: [
        { label: '视图', type: 'label' },
        { label: '工具栏', value: 'toolbar' },
        { label: '侧边栏', value: 'sidebar' }
      ]
    },
    { type: 'separator' },
    {
      type: 'radio',
      value: sort,
      onValueChange: setSort,
      children: [
        { label: '排序方式', type: 'label' },
        { label: '名称', value: 'name' },
        { label: '日期', value: 'date' }
      ]
    }
  ]}
>
  <Button>操作</Button>
</DropdownMenu>;
```

菜单中只有一个组时，使用 `DropdownMenuCheckbox` 或 `DropdownMenuRadio` 更简洁：

```tsx
<DropdownMenuRadio
  value={sort}
  items={[
    { label: '名称', value: 'name' },
    { label: '日期', value: 'date' }
  ]}
  onValueChange={setSort}
>
  <Button>操作</Button>
</DropdownMenuRadio>
```

### 选择后不关闭

选择菜单项后菜单会关闭。在该项的 `onSelect` 中调用 `event.preventDefault()` 可保持打开，例如需要连续勾选多个选项时。选中状态仍会正常变化。

```tsx
<DropdownMenuCheckbox
  checks={checks}
  items={[
    { label: '工具栏', onSelect: (event: Event) => event.preventDefault(), value: 'toolbar' },
    { label: '侧边栏', onSelect: (event: Event) => event.preventDefault(), value: 'sidebar' }
  ]}
  onChecksChange={setChecks}
>
  <Button>操作</Button>
</DropdownMenuCheckbox>
```

### 尺寸

| 尺寸  | 字号 |
| ----- | ---- |
| `xs`  | 10px |
| `sm`  | 12px |
| `md`  | 14px |
| `lg`  | 16px |
| `xl`  | 18px |
| `2xl` | 20px |

`size` 同时作用于面板、菜单项和子菜单。

### 自定义样式

`className` 作用于面板，其他部分使用 `classNames`。菜单项自身的 `className` 会取代对应的插槽，如 `classNames.item`。

```tsx
<DropdownMenu
  className="min-w-56"
  classNames={{ item: 'rounded-none', subContent: 'min-w-40' }}
  items={[{ label: '重命名' }, { className: 'text-destructive', label: '删除' }]}
>
  <Button>操作</Button>
</DropdownMenu>
```

## API

### DropdownMenu

| 属性           | 类型                                            | 默认值  | 说明                                    |
| -------------- | ----------------------------------------------- | ------- | --------------------------------------- |
| `items`        | `DropdownMenuOptionData[]`                      | -       | 菜单项，见下文（必填）                  |
| `children`     | `ReactNode`                                     | -       | 触发元素，必须是单个 React 元素         |
| `open`         | `boolean`                                       | -       | 菜单是否打开（受控）                    |
| `defaultOpen`  | `boolean`                                       | `false` | 菜单初始是否打开（非受控）              |
| `onOpenChange` | `(open: boolean) => void`                       | -       | 菜单打开或关闭时触发                    |
| `modal`        | `boolean`                                       | `true`  | 菜单打开时是否禁止与页面其他部分交互    |
| `dir`          | `'ltr' \| 'rtl'`                                | -       | 阅读方向                                |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | 面板、菜单项和子菜单的尺寸              |
| `className`    | `ClassValue`                                    | -       | 面板 class，会取代 `classNames.content` |
| `classNames`   | `MenuClassNames`                                | -       | 各插槽的 class                          |
| `contentProps` | `Omit<DropdownMenuContentProps, 'children'>`    | -       | 传给菜单面板的属性                      |

### DropdownMenuCheckbox

同时支持 `children`、`open`、`defaultOpen`、`onOpenChange`、`modal`、`dir`、`size`、`classNames` 和 `contentProps`。

| 属性             | 类型                           | 默认值 | 说明                                    |
| ---------------- | ------------------------------ | ------ | --------------------------------------- |
| `items`          | `MenuCheckboxGroupItemProps[]` | -      | 多选项、标题和分隔线（必填）            |
| `checks`         | `string[]`                     | -      | 选中的值（受控）                        |
| `onChecksChange` | `(checks: string[]) => void`   | -      | 选中的值变化时触发，参数为全部选中的值  |
| `className`      | `ClassValue`                   | -      | 面板 class，会取代 `classNames.content` |

### DropdownMenuRadio

同时支持 `children`、`open`、`defaultOpen`、`onOpenChange`、`modal`、`dir`、`size`、`classNames` 和 `contentProps`。

| 属性            | 类型                         | 默认值 | 说明                                    |
| --------------- | ---------------------------- | ------ | --------------------------------------- |
| `items`         | `MenuRadioItemOptionProps[]` | -      | 单选项、标题和分隔线（必填）            |
| `value`         | `string`                     | -      | 选中的值（受控）                        |
| `onValueChange` | `(value: string) => void`    | -      | 选中的值变化时触发                      |
| `className`     | `ClassValue`                 | -      | 面板 class，会取代 `classNames.content` |

### 菜单项类型

| `type`           | 主要字段                                                                           |
| ---------------- | ---------------------------------------------------------------------------------- |
| `'item'`（默认） | `label`、`onSelect`、`disabled`、`shortcut`、`leading`、`trailing`、`className`    |
| `'label'`        | `label`、`leading`、`trailing`、`className`                                        |
| `'separator'`    | -                                                                                  |
| `'sub'`          | `label`、`children`、`disabled`、`leading`、`trailing`、`triggerIcon`、`className` |
| `'checkbox'`     | `children`、`checks`、`onChecksChange`                                             |
| `'radio'`        | `children`、`value`、`onValueChange`                                               |

多选项和单选项支持普通菜单项的字段，另有 `value` 和 `indicatorIcon`，后者用于替换默认的勾选图标或圆点。

### contentProps

同时支持 Radix `DropdownMenu.Content` 的其他属性，如 `alignOffset`、`collisionPadding`、`loop`、`onCloseAutoFocus`。

| 字段         | 类型                                     | 默认值     | 说明                                                       |
| ------------ | ---------------------------------------- | ---------- | ---------------------------------------------------------- |
| `side`       | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | 在触发元素的哪一侧打开                                     |
| `align`      | `'start' \| 'center' \| 'end'`           | `'center'` | 与触发元素的对齐方式                                       |
| `sideOffset` | `number`                                 | `6`        | 与触发元素的间距，单位为像素                               |
| `showArrow`  | `boolean`                                | `false`    | 是否显示指向触发元素的箭头                                 |
| `className`  | `ClassValue`                             | -          | 面板 class（仅 `DropdownMenu`），会取代外层的 `className`  |
| `arrowClass` | `ClassValue`                             | -          | 箭头 class（仅 `DropdownMenu`），会取代 `classNames.arrow` |

### 子组件

需要其他结构时，可导入 `DropdownMenuContent`、`DropdownMenuItem`、`DropdownMenuLabel`、`DropdownMenuSeparator`、`DropdownMenuCheckboxGroup`、`DropdownMenuRadioGroup` 等部分，与 `radix-ui/dropdown-menu` 的 `Root` 和 `Trigger` 组合使用。`size` 不通过 context 共享，需要分别传给各部分。

### classNames 插槽

| Slot                 | 对应元素                                     |
| -------------------- | -------------------------------------------- |
| `content`            | 菜单面板                                     |
| `arrow`              | 箭头                                         |
| `group`              | 多选组或单选组的容器                         |
| `item`               | 普通项、多选项和单选项，不包括打开子菜单的项 |
| `itemIndicator`      | 勾选图标或圆点的容器                         |
| `radioIndicatorIcon` | 单选项默认的圆点                             |
| `label`              | 标题                                         |
| `separator`          | 分隔线                                       |
| `shortcut`           | 快捷键                                       |
| `subTrigger`         | 打开子菜单的菜单项                           |
| `subTriggerIcon`     | 该菜单项默认的箭头图标                       |
| `subContent`         | 子菜单面板                                   |

## 无障碍

- 焦点位于触发元素上时，按 `Enter`、`Space` 或 `↓` 打开菜单。菜单关闭后，焦点回到触发元素。
- 用方向键在菜单项间移动、打开或关闭子菜单，按 `Enter` 或 `Space` 选择，按 `Esc` 关闭。输入文字可跳转到匹配的菜单项。
- 菜单以触发元素的名称命名。触发元素只有图标时，请为其设置 `aria-label`。

## 注意事项

- `checks` 中的值按选中的先后顺序排列，而不是 `items` 中的顺序。
- 菜单通过 Portal 渲染到 `body` 下，不会被设置了 `overflow: hidden` 的父元素裁剪。
- 可通过 `ConfigProvider` 的 `dropdownMenu` 统一设置所有 `DropdownMenu` 的 `className`、`classNames`、`dir` 和 `size`，对 `DropdownMenuCheckbox` 和 `DropdownMenuRadio` 无效。
