# Menubar 菜单栏

[English](./README.md) | 简体中文

始终可见的横向菜单栏，类似桌面应用顶部的菜单。基于 [Radix UI Menubar](https://www.radix-ui.com/primitives/docs/components/menubar) 封装，使用 `tailwind-variants` 管理样式。

有两种使用方式：

- **`Menubar`**：通过 `items` 渲染菜单栏及其中的菜单，适合大多数场景。
- **`MenubarRoot` / `MenubarMenu` / `MenubarTrigger` / `MenubarContent` / `MenubarItem` 等**：自行组合各部分，例如在同一个菜单中混合使用普通操作和多选项。

只需要一个由按钮打开的菜单时，请使用 [`DropdownMenu`](../dropdown-menu)。用于网站导航时，请使用 `NavigationMenu`。

## 使用

`items` 中的每一项是一个菜单：`label` 是菜单栏上的文字，`children` 是菜单中的菜单项。

```tsx
import { Menubar } from '@skyroc/web-ui';

const Demo = () => (
  <Menubar
    items={[
      {
        label: '文件',
        children: [
          { label: '新建标签页', onSelect: () => console.log('new tab'), shortcut: ['meta', 't'] },
          { disabled: true, label: '新建隐私窗口' },
          { type: 'separator' },
          { label: '打印' }
        ]
      },
      {
        label: '编辑',
        children: [{ label: '撤销' }, { label: '重做' }]
      }
    ]}
  />
);
```

不写 `type` 时为普通菜单项。`shortcut` 仅用于显示，快捷键需要自行绑定。

在组件外声明 `items` 时，请标注类型 `MenubarOptionData[]`，以便正确推断 `type`。

### 子菜单

子菜单可以多层嵌套。

```tsx
<Menubar
  items={[
    {
      label: '文件',
      children: [
        { label: '打开' },
        {
          label: '分享',
          type: 'sub',
          children: [{ label: '邮件' }, { label: '短信' }]
        }
      ]
    }
  ]}
/>
```

### 多选菜单与单选菜单

在菜单上设置 `type`，其中的所有菜单项会变为多选项或单选项。两者都是受控的：多选使用 `checks` 和 `onChecksChange`，单选使用 `value` 和 `onValueChange`。`children` 中也可以放标题和分隔线，但不能放子菜单。

```tsx
const [checks, setChecks] = useState(['toolbar']);
const [theme, setTheme] = useState('light');

<Menubar
  items={[
    {
      label: '视图',
      type: 'checkbox',
      checks,
      onChecksChange: setChecks,
      children: [{ label: '工具栏', value: 'toolbar' }, { type: 'separator' }, { label: '侧边栏', value: 'sidebar' }]
    },
    {
      label: '主题',
      type: 'radio',
      value: theme,
      onValueChange: setTheme,
      children: [
        { label: '浅色', value: 'light' },
        { label: '深色', value: 'dark' }
      ]
    }
  ]}
/>;
```

### 选择后不关闭

选择菜单项后菜单会关闭。在该项的 `onSelect` 中调用 `event.preventDefault()` 可保持打开，选中状态仍会正常变化。

```tsx
{ label: '工具栏', onSelect: (event: Event) => event.preventDefault(), value: 'toolbar' }
```

### 图标与禁用

`leading` 和 `trailing` 分别显示在文字前后，菜单和菜单项都支持。图标大小需要自行设置。在菜单上设置 `disabled` 后，该菜单无法打开。

```tsx
<Menubar
  items={[
    {
      label: '文件',
      leading: <File className="size-4" />,
      children: [{ label: '复制', leading: <Copy className="size-4" /> }]
    },
    { disabled: true, label: '编辑', children: [{ label: '撤销' }] }
  ]}
/>
```

### 受控

向 `Menubar` 传入 `value` 和 `onValueChange`，可控制当前打开的菜单。需要为每个菜单设置 `value`，空字符串表示全部关闭。

```tsx
const [openMenu, setOpenMenu] = useState('');

<Menubar
  value={openMenu}
  items={[
    { label: '文件', value: 'file', children: [{ label: '打开' }] },
    { label: '编辑', value: 'edit', children: [{ label: '撤销' }] }
  ]}
  onValueChange={setOpenMenu}
/>;
```

`radio` 菜单的 `value` 表示选中项，请改用 `menuValue` 作为菜单的标识。

### 位置

面板默认在触发按钮下方打开，并与其起始侧对齐。在 `Menubar` 上设置 `contentProps` 可调整所有菜单，在菜单上设置则只调整该菜单。菜单自身的 `contentProps` 会取代 `Menubar` 上的，而不是合并。

```tsx
<Menubar
  contentProps={{ sideOffset: 4 }}
  items={[
    { label: '文件', children: [{ label: '打开' }] },
    { contentProps: { align: 'end' }, label: '帮助', children: [{ label: '关于' }] }
  ]}
/>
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

`size` 同时作用于菜单栏、触发按钮、面板、菜单项和子菜单。

### 自定义样式

`className` 作用于菜单栏，其他部分使用 `classNames`。菜单上的 `className` 作用于其面板，普通菜单项上的 `className` 会取代 `classNames.item`。

```tsx
<Menubar
  className="w-fit"
  classNames={{ content: 'min-w-56', trigger: 'px-3' }}
  items={[
    {
      label: '文件',
      children: [{ label: '打开' }, { className: 'text-destructive', label: '删除' }]
    }
  ]}
/>
```

### 组合使用

各部分从 `@skyroc/web-ui/primitives` 导出。`size` 不通过 context 共享，需要分别传给各部分。

```tsx
import {
  MenubarCheckboxGroup,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRoot,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger
} from '@skyroc/web-ui/primitives';

<MenubarRoot>
  <MenubarMenu value="view">
    <MenubarTrigger>视图</MenubarTrigger>
    <MenubarContent>
      <MenubarItem shortcut={['meta', 'r']}>重新加载</MenubarItem>
      <MenubarSub>
        <MenubarSubTrigger>缩放</MenubarSubTrigger>
        <MenubarSubContent>
          <MenubarItem>放大</MenubarItem>
          <MenubarItem>缩小</MenubarItem>
        </MenubarSubContent>
      </MenubarSub>
      <MenubarSeparator />
      <MenubarCheckboxGroup
        checks={checks}
        items={[
          { label: '工具栏', value: 'toolbar' },
          { label: '侧边栏', value: 'sidebar' }
        ]}
        onChecksChange={setChecks}
      />
    </MenubarContent>
  </MenubarMenu>
</MenubarRoot>;
```

## API

### Menubar

同时支持原生 `div` 的属性，这些属性会传给菜单栏。

| 属性            | 类型                                            | 默认值 | 说明                                         |
| --------------- | ----------------------------------------------- | ------ | -------------------------------------------- |
| `items`         | `MenubarOptionData[]`                           | -      | 菜单，见下文（必填）                         |
| `value`         | `string`                                        | -      | 当前打开的菜单的 `value`（受控）             |
| `defaultValue`  | `string`                                        | -      | 初始打开的菜单的 `value`（非受控）           |
| `onValueChange` | `(value: string) => void`                       | -      | 菜单打开或关闭时触发                         |
| `loop`          | `boolean`                                       | `true` | 用方向键移动时，是否从最后一个回到第一个     |
| `dir`           | `'ltr' \| 'rtl'`                                | -      | 阅读方向                                     |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'` | 菜单栏、触发按钮、面板、菜单项和子菜单的尺寸 |
| `contentProps`  | `MenubarPanelProps`                             | -      | 所有菜单的面板属性，见下文                   |
| `className`     | `ClassValue`                                    | -      | 菜单栏 class                                 |
| `classNames`    | `MenuClassNames & { trigger?: ClassValue }`     | -      | 各插槽的 class                               |

### 菜单

即 `items` 中的每一项。同时支持原生 `button` 的属性，这些属性会传给触发按钮。

| 字段           | 类型                              | 默认值   | 说明                                         |
| -------------- | --------------------------------- | -------- | -------------------------------------------- |
| `label`        | `ReactNode`                       | -        | 菜单栏上的文字（必填）                       |
| `children`     | `array`                           | -        | 菜单中的菜单项，见下文（必填）               |
| `type`         | `'item' \| 'checkbox' \| 'radio'` | `'item'` | 菜单类型                                     |
| `value`        | `string`                          | -        | 菜单的标识，在 `radio` 菜单中为选中的值      |
| `disabled`     | `boolean`                         | `false`  | 是否禁止打开                                 |
| `leading`      | `ReactNode`                       | -        | 文字前的内容                                 |
| `trailing`     | `ReactNode`                       | -        | 文字后的内容                                 |
| `shortcut`     | `string \| string[]`              | -        | 显示在触发按钮上的快捷键                     |
| `size`         | `ThemeSize`                       | -        | 该菜单的尺寸，触发按钮的字号仍跟随 `Menubar` |
| `contentProps` | `MenubarPanelProps`               | -        | 面板属性，会取代 `Menubar` 的 `contentProps` |
| `className`    | `ClassValue`                      | -        | 面板 class，与 `classNames.content` 合并     |

`checkbox` 和 `radio` 菜单的字段：

| 字段             | 类型                         | 适用菜单   | 说明                                   |
| ---------------- | ---------------------------- | ---------- | -------------------------------------- |
| `checks`         | `string[]`                   | `checkbox` | 选中的值（受控）                       |
| `onChecksChange` | `(checks: string[]) => void` | `checkbox` | 选中的值变化时触发，参数为全部选中的值 |
| `onValueChange`  | `(value: string) => void`    | `radio`    | 选中的值变化时触发                     |
| `menuValue`      | `string`                     | `radio`    | 菜单的标识，用于代替 `value`           |

### contentProps

支持 Radix `Menubar.Content` 除 `children` 外的属性，如 `side`、`collisionPadding`、`loop`、`onCloseAutoFocus`。设置样式请使用菜单的 `className` 或 `classNames.content`。

| 字段          | 类型                           | 默认值    | 说明                         |
| ------------- | ------------------------------ | --------- | ---------------------------- |
| `align`       | `'start' \| 'center' \| 'end'` | `'start'` | 与触发按钮的对齐方式         |
| `alignOffset` | `number`                       | `-4`      | 对齐方向上的偏移，单位为像素 |
| `sideOffset`  | `number`                       | `8`       | 与触发按钮的间距，单位为像素 |

### 菜单项类型

| `type`           | 主要字段                                                                           |
| ---------------- | ---------------------------------------------------------------------------------- |
| `'item'`（默认） | `label`、`onSelect`、`disabled`、`shortcut`、`leading`、`trailing`、`className`    |
| `'label'`        | `label`、`leading`、`trailing`、`className`                                        |
| `'separator'`    | -                                                                                  |
| `'sub'`          | `label`、`children`、`disabled`、`leading`、`trailing`、`triggerIcon`、`className` |

`checkbox` 和 `radio` 菜单中的菜单项支持普通菜单项的字段，另有 `value` 和 `indicatorIcon`，后者用于替换默认的勾选图标或圆点。

### 子组件

| 组件                                                             | 说明                                                                               |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `MenubarRoot`                                                    | 菜单栏                                                                             |
| `MenubarMenu`                                                    | 包裹一个触发按钮及其面板，`value` 为菜单的标识                                     |
| `MenubarTrigger`                                                 | 菜单栏上的按钮，支持 `leading`、`trailing` 和 `shortcut`                           |
| `MenubarContent`                                                 | 面板，通过 Portal 渲染，默认 `align="start"`、`alignOffset={-4}`、`sideOffset={8}` |
| `MenubarItem`                                                    | 普通菜单项，设置 `inset` 可缩进，与多选项、单选项对齐                              |
| `MenubarLabel` / `MenubarSeparator` / `MenubarGroup`             | 标题、分隔线和分组                                                                 |
| `MenubarSub` / `MenubarSubTrigger` / `MenubarSubContent`         | 子菜单                                                                             |
| `MenubarCheckboxGroup` / `MenubarRadioGroupData`                 | 通过 `items` 渲染的多选组和单选组                                                  |
| `MenubarCheckboxItem` / `MenubarRadioGroup` / `MenubarRadioItem` | 用于自行组合的多选项、单选组和单选项                                               |
| `MenubarShortcut`                                                | 快捷键，`children` 必须是字符串，需要多个按键时请使用菜单项的 `shortcut`           |

### classNames 插槽

| Slot                 | 对应元素                                     |
| -------------------- | -------------------------------------------- |
| `trigger`            | 菜单栏上的触发按钮                           |
| `content`            | 菜单面板                                     |
| `group`              | 多选菜单或单选菜单中菜单项的容器             |
| `item`               | 普通项、多选项和单选项，不包括打开子菜单的项 |
| `itemIndicator`      | 勾选图标或圆点的容器                         |
| `radioIndicatorIcon` | 单选项默认的圆点                             |
| `label`              | 标题                                         |
| `separator`          | 分隔线                                       |
| `shortcut`           | 快捷键，包括触发按钮和菜单项上的             |
| `subTrigger`         | 打开子菜单的菜单项                           |
| `subTriggerIcon`     | 该菜单项默认的箭头图标                       |
| `subContent`         | 子菜单面板                                   |

## 无障碍

- 整个菜单栏只占一个 Tab 停留位。用 `←` 和 `→` 在菜单间移动，按 `Enter`、`Space` 或 `↓` 打开菜单。
- 菜单打开后，用 `↑` 和 `↓` 在菜单项间移动，用 `←` 和 `→` 打开或关闭子菜单、切换到相邻菜单，按 `Enter` 或 `Space` 选择，按 `Esc` 关闭。输入文字可跳转到匹配的菜单项。
- 已有菜单打开时，将指针移到其他触发按钮上会直接打开对应的菜单。
- 菜单以触发按钮的名称命名。触发按钮只有图标时，请为其设置 `aria-label`。

## 注意事项

- `checks` 中的值按选中的先后顺序排列，而不是 `children` 中的顺序。
- 面板通过 Portal 渲染到 `body` 下，不会被设置了 `overflow: hidden` 的父元素裁剪。
- `ConfigProvider` 不支持配置 `Menubar`。
