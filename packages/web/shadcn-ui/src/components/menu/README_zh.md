# Menu 菜单基础部件

[English](./README.md) | 简体中文

[`DropdownMenu`](../dropdown-menu)、[`ContextMenu`](../context-menu) 和 [`Menubar`](../menubar) 共用的基础部件，包括面板、菜单项、选项组和子菜单。基于 Radix UI 的菜单原语封装，使用 `tailwind-variants` 管理样式。

这里没有可以直接使用的 `Menu` 组件。业务中请使用上面三个组件，只有需要实现新的菜单形式时才使用这些部件。

## 使用

部件从 `@skyroc/web-ui/primitives` 导入，`@skyroc/web-ui` 没有导出它们。部件必须放在菜单根组件内，下面使用 `radix-ui/internal` 的 `Menu.Root`。`Menu.Root` 不管理打开状态，`Menu.Anchor` 只用于定位，因此需要自行打开菜单。

```tsx
import { Button, MenuContent, MenuItem, MenuLabel, MenuSeparator } from '@skyroc/web-ui/primitives';
import { Menu } from 'radix-ui/internal';
import { useState } from 'react';

const Demo = () => {
  const [open, setOpen] = useState(false);

  return (
    <Menu.Root
      open={open}
      onOpenChange={setOpen}
    >
      <Menu.Anchor asChild>
        <Button
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen(true)}
        >
          插入
        </Button>
      </Menu.Anchor>

      <MenuContent aria-label="插入">
        <MenuLabel>内容块</MenuLabel>
        <MenuItem onSelect={() => console.log('heading')}>标题</MenuItem>
        <MenuItem shortcut={['meta', 'k']}>链接</MenuItem>
        <MenuSeparator />
        <MenuItem disabled>表格</MenuItem>
      </MenuContent>
    </Menu.Root>
  );
};
```

`shortcut` 仅用于显示，快捷键需要自行绑定。`radix-ui/internal` 是 Radix 的内部入口，升级 `radix-ui` 时请留意其变化。

### 位置

通过 `MenuContent` 的 `side`、`align` 和 `sideOffset` 调整。`showArrow` 用于显示指向锚点的箭头。面板自带少量偏移，需要精确对齐时用 `className` 重置。

```tsx
<MenuContent
  showArrow
  align="start"
  className="mt-0 translate-x-0 rtl:translate-x-0"
  sideOffset={6}
>
  <MenuItem>标题</MenuItem>
</MenuContent>
```

### 通过数据渲染

`MenuOption` 根据一个对象渲染菜单项、标题、分隔线或子菜单，不支持多选组和单选组。

```tsx
import type { MenuOptionData } from '@skyroc/web-ui/primitives';

const items: MenuOptionData[] = [
  { label: '文件', type: 'label' },
  { label: '重命名' },
  { type: 'separator' },
  { label: '分享', type: 'sub', children: [{ label: '邮件' }, { label: '短信' }] }
];

<MenuContent>
  {items.map((item, index) => (
    <MenuOption
      item={item}
      key={String(index)}
    />
  ))}
</MenuContent>;
```

### 多选组

通过 `checks` 和 `onChecksChange` 控制。`items` 中也可以放标题和分隔线。

```tsx
const [checks, setChecks] = useState(['toolbar']);

<MenuCheckboxGroup
  checks={checks}
  items={[
    { label: '视图', type: 'label' },
    { label: '工具栏', value: 'toolbar' },
    { label: '侧边栏', value: 'sidebar' }
  ]}
  onChecksChange={setChecks}
/>;
```

### 单选组

通过 `value` 和 `onValueChange` 控制。

```tsx
const [sort, setSort] = useState('name');

<MenuRadioGroup
  items={[
    { label: '名称', value: 'name' },
    { label: '日期', value: 'date' }
  ]}
  value={sort}
  onValueChange={setSort}
/>;
```

### 配合其他 Radix 菜单

所有部件使用的原语必须与根组件来自同一种 Radix 菜单。默认原语适用于 `Menu.Root`，使用其他根组件时，需要通过 `component` 和其他 `*Component` 属性传入对应的原语。`DropdownMenu`、`ContextMenu` 和 `Menubar` 就是这样实现的。

```tsx
import { MenuItem } from '@skyroc/web-ui/primitives';
import type { MenuItemProps } from '@skyroc/web-ui/primitives';
import { Item } from 'radix-ui/dropdown-menu';

const DropdownItem = (props: MenuItemProps) => (
  <MenuItem
    {...props}
    component={Item}
  />
);
```

原语不匹配时通常会报错，如 `MenuItem must be used within Menu`。`MenuItemIndicator` 不匹配时不会报错，但勾选图标或圆点始终不显示。

### 尺寸

| 尺寸  | 字号 |
| ----- | ---- |
| `xs`  | 10px |
| `sm`  | 12px |
| `md`  | 14px |
| `lg`  | 16px |
| `xl`  | 18px |
| `2xl` | 20px |

`size` 不通过 context 共享，需要分别传给各部件。字号由面板决定，其他部件的 `size` 主要影响间距。

## API

各部件同时支持对应 Radix 原语的属性和 `className`。除 `MenuArrow` 外都支持 `size`，默认为 `'md'`。

### MenuContent

| 属性              | 类型                                     | 默认值         | 说明                     |
| ----------------- | ---------------------------------------- | -------------- | ------------------------ |
| `side`            | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'`     | 在锚点的哪一侧打开       |
| `align`           | `'start' \| 'center' \| 'end'`           | `'center'`     | 与锚点的对齐方式         |
| `sideOffset`      | `number`                                 | `0`            | 与锚点的间距，单位为像素 |
| `showArrow`       | `boolean`                                | `false`        | 是否显示指向锚点的箭头   |
| `arrowClass`      | `ClassValue`                             | -              | 箭头 class               |
| `component`       | `ElementType`                            | `Menu.Content` | 面板原语                 |
| `portalComponent` | `ElementType`                            | `Menu.Portal`  | Portal 原语              |
| `arrowComponent`  | `ElementType`                            | `Menu.Arrow`   | 箭头原语或组件           |

### MenuItem

| 属性         | 类型                                         | 默认值      | 说明                                   |
| ------------ | -------------------------------------------- | ----------- | -------------------------------------- |
| `onSelect`   | `(event: Event) => void`                     | -           | 选择时触发，阻止默认行为可保持菜单打开 |
| `disabled`   | `boolean`                                    | `false`     | 是否禁用                               |
| `leading`    | `ReactNode`                                  | -           | 文字之前的内容                         |
| `trailing`   | `ReactNode`                                  | -           | 文字之后的内容                         |
| `shortcut`   | `string \| string[]`                         | -           | 显示的快捷键                           |
| `classNames` | `Pick<MenuClassNames, 'item' \| 'shortcut'>` | -           | 各插槽的 class                         |
| `component`  | `ComponentType`                              | `Menu.Item` | 菜单项原语                             |

### MenuCheckboxItem 与 MenuRadioItem

同时支持 `onSelect`、`disabled`、`leading`、`trailing`、`shortcut`、`classNames` 和 `component`。

| 属性                 | 类型                                  | 默认值              | 说明                   |
| -------------------- | ------------------------------------- | ------------------- | ---------------------- |
| `checked`            | `boolean \| 'indeterminate'`          | `false`             | 是否选中（仅多选项）   |
| `onCheckedChange`    | `(checked: boolean) => void`          | -                   | 切换时触发（仅多选项） |
| `value`              | `string`                              | -                   | 在组中的值             |
| `indicatorIcon`      | `ReactNode`                           | 勾选图标或圆点      | 选中时显示的图标       |
| `indicatorComponent` | `ElementType<MenuItemIndicatorProps>` | `MenuItemIndicator` | 指示器组件             |

### MenuCheckboxGroup

| 属性                 | 类型                                 | 默认值             | 说明                                   |
| -------------------- | ------------------------------------ | ------------------ | -------------------------------------- |
| `items`              | `MenuCheckboxGroupItemProps[]`       | -                  | 多选项、标题和分隔线（必填）           |
| `checks`             | `string[]`                           | -                  | 选中的值（受控）                       |
| `onChecksChange`     | `(checks: string[]) => void`         | -                  | 选中的值变化时触发，参数为全部选中的值 |
| `classNames`         | `MenuClassNames`                     | -                  | 各插槽的 class                         |
| `component`          | `ElementType<MenuCheckboxItemProps>` | `MenuCheckboxItem` | 多选项组件                             |
| `groupComponent`     | `ElementType`                        | `Menu.Group`       | 组原语                                 |
| `labelComponent`     | `ElementType<MenuLabelProps>`        | `MenuLabel`        | 标题组件                               |
| `separatorComponent` | `ElementType<MenuSeparatorProps>`    | `MenuSeparator`    | 分隔线组件                             |

### MenuRadioGroup

同时支持 `classNames`、`labelComponent` 和 `separatorComponent`。

| 属性             | 类型                              | 默认值            | 说明                         |
| ---------------- | --------------------------------- | ----------------- | ---------------------------- |
| `items`          | `MenuRadioItemOptionProps[]`      | -                 | 单选项、标题和分隔线（必填） |
| `value`          | `string`                          | -                 | 选中的值（受控）             |
| `onValueChange`  | `(value: string) => void`         | -                 | 选中的值变化时触发           |
| `component`      | `ElementType<MenuRadioItemProps>` | `MenuRadioItem`   | 单选项组件                   |
| `groupComponent` | `ElementType`                     | `Menu.RadioGroup` | 组原语                       |

### MenuOption

| 属性                  | 类型                               | 默认值           | 说明                 |
| --------------------- | ---------------------------------- | ---------------- | -------------------- |
| `item`                | `MenuOptionData`                   | -                | 要渲染的数据（必填） |
| `classNames`          | `MenuClassNames`                   | -                | 各插槽的 class       |
| `component`           | `ElementType<MenuItemProps>`       | `MenuItem`       | 菜单项组件           |
| `labelComponent`      | `ElementType<MenuLabelProps>`      | `MenuLabel`      | 标题组件             |
| `separatorComponent`  | `ElementType<MenuSeparatorProps>`  | `MenuSeparator`  | 分隔线组件           |
| `subComponent`        | `ElementType`                      | `Menu.Sub`       | 子菜单根组件         |
| `subTriggerComponent` | `ElementType<MenuSubTriggerProps>` | `MenuSubTrigger` | 打开子菜单的菜单项   |
| `subContentComponent` | `ElementType<MenuSubContentProps>` | `MenuSubContent` | 子菜单面板           |

`item` 可以是以下类型：

| `type`           | 主要字段                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| `'item'`（默认） | `label`、`onSelect`、`disabled`、`shortcut`、`leading`、`trailing`、`className`                                   |
| `'label'`        | `label`、`leading`、`trailing`、`className`                                                                       |
| `'separator'`    | -                                                                                                                 |
| `'sub'`          | `label`、`children`、`disabled`、`leading`、`trailing`、`triggerIcon`、`className`、`subProps`、`subContentProps` |

`subProps` 传给 `subComponent`，`subContentProps` 传给子菜单面板。

### 其他部件

| 部件                | 主要属性                                                                      | 说明                            |
| ------------------- | ----------------------------------------------------------------------------- | ------------------------------- |
| `MenuLabel`         | `leading`、`trailing`、`classNames`、`component`                              | 标题                            |
| `MenuSeparator`     | `component`                                                                   | 分隔线                          |
| `MenuShortcut`      | `value`                                                                       | 快捷键，使用 `KeyboardKey` 显示 |
| `MenuItemIndicator` | `component`                                                                   | 勾选图标或圆点的容器            |
| `MenuArrow`         | `component`                                                                   | 面板的箭头                      |
| `MenuSubTrigger`    | `leading`、`trailing`、`triggerIcon`、`disabled`、`classNames`、`component`   | 打开子菜单的菜单项              |
| `MenuSubContent`    | `sideOffset`、`alignOffset`、`component`、`portalComponent`、`groupComponent` | 子菜单面板                      |

### classNames 插槽

部件自身的 `className` 会取代对应的插槽，如 `classNames.item`。面板和箭头的样式请使用 `MenuContent` 的 `className` 和 `arrowClass`。

| Slot                 | 对应元素                                     |
| -------------------- | -------------------------------------------- |
| `group`              | 多选组或单选组的容器                         |
| `item`               | 普通项、多选项和单选项，不包括打开子菜单的项 |
| `itemIndicator`      | 勾选图标或圆点的容器                         |
| `radioIndicatorIcon` | 单选项默认的圆点                             |
| `label`              | 标题                                         |
| `separator`          | 分隔线                                       |
| `shortcut`           | 快捷键                                       |
| `subTrigger`         | 打开子菜单的菜单项                           |
| `subTriggerIcon`     | 该菜单项默认的箭头图标                       |
| `subContent`         | 由 `MenuOption` 渲染的子菜单面板             |

## 无障碍

- 用方向键在菜单项间移动、打开或关闭子菜单，按 `Enter` 或 `Space` 选择，按 `Esc` 关闭。输入文字可跳转到匹配的菜单项。
- `Menu.Anchor` 不会添加 ARIA 属性，请自行为触发元素设置 `aria-haspopup="menu"` 和 `aria-expanded`。
- 使用 `Menu.Root` 时面板默认没有名称，请为 `MenuContent` 设置 `aria-label` 或 `aria-labelledby`。

## 注意事项

- `checks` 中的值按选中的先后顺序排列，而不是 `items` 中的顺序。
- 在多选组和单选组中，组的 `classNames` 和 `size` 会覆盖各选项自身的设置。需要单独调整某一项时，请使用该项的 `className`。
- 面板和子菜单通过 Portal 渲染到 `body` 下，不会被设置了 `overflow: hidden` 的父元素裁剪。
