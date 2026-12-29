# NavigationMenu 导航菜单

[English](./README.md) | 简体中文

网站导航栏，其中的每一项可以是链接，也可以是用于展开链接面板的按钮。基于 [Radix UI Navigation Menu](https://www.radix-ui.com/primitives/docs/components/navigation-menu) 封装，使用 `tailwind-variants` 管理样式。

有两种使用方式：

- **`NavigationMenu`**：通过 `items` 渲染导航栏及其面板，适合大多数场景。
- **`NavigationMenuRoot` / `NavigationMenuList` / `NavigationMenuItem` / `NavigationMenuTrigger` / `NavigationMenuContent` 等**：自行组合各部分，例如自定义面板布局。

用于执行操作而不是跳转时，请使用 [`Menubar`](../menubar) 或 [`DropdownMenu`](../dropdown-menu)。

## 使用

带有 `children` 的项会展开面板，设置 `type: 'link'` 的项是导航栏上的链接。

```tsx
import { NavigationMenu } from '@skyroc/web-ui';

const Demo = () => (
  <NavigationMenu
    classNames={{ subLink: 'w-80' }}
    items={[
      {
        label: '指南',
        children: [
          { description: '了解这个组件库。', href: '/introduction', label: '介绍' },
          { description: '安装并完成配置。', href: '/installation', label: '安装' }
        ]
      },
      { href: '/pricing', label: '价格', type: 'link' }
    ]}
  />
);
```

面板没有固定宽度，请通过 `classNames.subLink` 设置其中链接的宽度。

在组件外声明 `items` 时，请标注类型 `NavigationMenuItemOption[]`，以便正确推断 `type`。

### 路由链接

链接默认渲染为 `<a>`。通过 `component` 传入路由库的链接组件，可使用客户端跳转。该组件需要将属性和 `ref` 传给 `<a>`。

```tsx
import Link from 'next/link';

<NavigationMenu
  items={[
    {
      label: '组件',
      children: [{ component: Link, href: '/dialog', label: 'Dialog' }]
    },
    { component: Link, href: '/about', label: '关于', type: 'link' }
  ]}
/>;
```

需要统一设置时，导航栏上的链接使用 `linkProps={{ component: Link }}`，面板中的链接使用 `childLinkProps={{ component: Link }}`。

### 当前页面

在当前页面对应的链接上设置 `active`，会添加 `aria-current="page"` 和 `data-active`。链接没有默认的选中样式，需要自行添加。

```tsx
<NavigationMenu
  classNames={{ link: 'data-[active]:bg-accent' }}
  items={[
    { active: true, href: '/docs', label: '文档', type: 'link' },
    { href: '/blog', label: '博客', type: 'link' }
  ]}
/>
```

### 图标

`leading` 和 `trailing` 分别显示在文字前后。`trailing` 会取代默认的箭头，传入空的 Fragment 可去掉箭头。自己传入的图标需要自行设置大小。

```tsx
<NavigationMenu
  items={[
    {
      label: '指南',
      leading: <BookOpen className="size-4" />,
      children: [{ href: '/introduction', label: '介绍', leading: <House className="size-4" />, trailing: <></> }]
    }
  ]}
/>
```

面板中链接的默认箭头为 24px，可通过 `classNames={{ itemIcon: 'size-4' }}` 调整。

### 禁用

在带面板的项上设置 `disabled` 后，面板无法展开。在链接上设置后，链接无法跳转，按 `Tab` 时也会跳过。

```tsx
<NavigationMenu
  items={[
    { disabled: true, label: '指南', children: [{ href: '/introduction', label: '介绍' }] },
    { disabled: true, href: '/help', label: '帮助', type: 'link' }
  ]}
/>
```

### 展开延迟

指针在触发按钮上停留 200ms 后展开面板，可通过 `delayDuration` 调整。面板关闭后的 `skipDelayDuration` 时间内，再次展开没有延迟。

```tsx
<NavigationMenu
  delayDuration={0}
  items={items}
/>
```

### 受控

为每一项设置 `value`，并向 `NavigationMenu` 传入 `value` 和 `onValueChange`，可控制当前展开的面板。空字符串表示全部关闭。只需要指定初始展开的面板时，使用 `defaultValue`。

```tsx
const [openItem, setOpenItem] = useState('');

<NavigationMenu
  value={openItem}
  items={[
    { label: '指南', value: 'guide', children: [{ href: '/introduction', label: '介绍' }] },
    { label: '组件', value: 'components', children: [{ href: '/dialog', label: 'Dialog' }] }
  ]}
  onValueChange={setOpenItem}
/>;
```

### 箭头

设置 `showArrow` 后，已展开的触发按钮下方会显示小箭头。

```tsx
<NavigationMenu
  showArrow
  items={items}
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

`size` 同时作用于导航栏、触发按钮、链接和面板。

### 自定义样式

`className` 作用于根元素 `<nav>`，其他部分使用 `classNames`。导航项或面板中链接上的 `className`，会取代对应的 `classNames.trigger`、`classNames.link` 或 `classNames.subLink`。

面板中的链接默认排成两列，可通过 `classNames.subList` 调整。

```tsx
<NavigationMenu
  classNames={{ subLink: 'w-64', subList: 'grid-cols-1' }}
  items={items}
/>
```

### 组合使用

各部分从 `@skyroc/web-ui/primitives` 导出。`size` 不通过 context 共享，需要分别传给各部分。展开的面板显示在 `NavigationMenuViewport` 中。

需要控制当前展开的面板时，在每个 `NavigationMenuItem` 上设置 `value`，在 `NavigationMenuRoot` 上设置 `value` 和 `onValueChange`。

```tsx
import {
  NavigationMenuChildLink,
  NavigationMenuChildList,
  NavigationMenuChildListItem,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  NavigationMenuViewport
} from '@skyroc/web-ui/primitives';

const [openItem, setOpenItem] = useState('');

<NavigationMenuRoot
  value={openItem}
  onValueChange={setOpenItem}
>
  <NavigationMenuList>
    <NavigationMenuItem value="guide">
      <NavigationMenuTrigger>指南</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuChildList className="grid-cols-1">
          <NavigationMenuChildListItem>
            <NavigationMenuChildLink
              className="w-80"
              description="了解这个组件库。"
              href="/introduction"
            >
              介绍
            </NavigationMenuChildLink>
          </NavigationMenuChildListItem>
        </NavigationMenuChildList>
      </NavigationMenuContent>
    </NavigationMenuItem>

    <NavigationMenuItem>
      <NavigationMenuLink href="/pricing">价格</NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>

  <NavigationMenuIndicator />
  <NavigationMenuViewport />
</NavigationMenuRoot>;
```

## API

### NavigationMenu

同时支持原生 `nav` 的属性，这些属性会传给根元素。

| 属性                 | 类型                                            | 默认值  | 说明                                           |
| -------------------- | ----------------------------------------------- | ------- | ---------------------------------------------- |
| `items`              | `NavigationMenuItemOption[]`                    | -       | 导航项，见下文（必填）                         |
| `value`              | `string`                                        | -       | 当前展开的项的 `value`（受控）                 |
| `defaultValue`       | `string`                                        | -       | 初始展开的项的 `value`（非受控）               |
| `showArrow`          | `boolean`                                       | `false` | 是否在已展开的触发按钮下方显示小箭头           |
| `delayDuration`      | `number`                                        | `200`   | 悬停后展开面板的延迟，单位为毫秒               |
| `skipDelayDuration`  | `number`                                        | `300`   | 面板关闭后，再次展开无需延迟的时间，单位为毫秒 |
| `onValueChange`      | `(value: string) => void`                       | -       | 面板展开或关闭时触发，关闭时参数为空字符串     |
| `dir`                | `'ltr' \| 'rtl'`                                | -       | 阅读方向                                       |
| `size`               | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | 导航栏、触发按钮、链接和面板的尺寸             |
| `className`          | `ClassValue`                                    | -       | 根元素 class                                   |
| `classNames`         | `NavigationMenuClassNames`                      | -       | 各插槽的 class                                 |
| `listProps`          | `NavigationMenuListProps`                       | -       | 导航栏列表的属性                               |
| `itemProps`          | `NavigationMenuItemProps`                       | -       | 导航栏上所有 `<li>` 的属性                     |
| `triggerProps`       | `NavigationMenuTriggerProps`                    | -       | 所有触发按钮的属性                             |
| `linkProps`          | `NavigationMenuLinkProps`                       | -       | 导航栏上所有链接的属性                         |
| `contentProps`       | `NavigationMenuContentProps`                    | -       | 所有面板内容的属性                             |
| `childListProps`     | `NavigationMenuChildListProps`                  | -       | 所有面板中列表的属性                           |
| `childListItemProps` | `NavigationMenuChildListItemProps`              | -       | 面板中所有 `<li>` 的属性                       |
| `childLinkProps`     | `NavigationMenuChildLinkProps`                  | -       | 面板中所有链接的属性                           |

这些属性中的 `className` 或 `classNames` 会取代 `NavigationMenu` 上对应的 `classNames`。导航项或链接自身的字段优先级最高。

### 带面板的项

同时支持原生 `button` 的属性，这些属性会传给触发按钮。

| 字段        | 类型                              | 默认值  | 说明                           |
| ----------- | --------------------------------- | ------- | ------------------------------ |
| `label`     | `ReactNode`                       | -       | 触发按钮的文字（必填）         |
| `children`  | `NavigationMenuItemChildOption[]` | -       | 面板中的链接，见下文           |
| `value`     | `string`                          | -       | 该项的标识，默认自动生成       |
| `disabled`  | `boolean`                         | `false` | 是否禁止展开                   |
| `leading`   | `ReactNode`                       | -       | 文字前的内容                   |
| `trailing`  | `ReactNode`                       | -       | 文字后的内容，会取代默认的箭头 |
| `className` | `ClassValue`                      | -       | 触发按钮 class                 |

### 链接

适用于 `type: 'link'` 的项和 `children` 中的链接。同时支持原生 `a` 的属性，如 `target`、`rel`。

| 字段          | 类型                     | 默认值  | 说明                                                     |
| ------------- | ------------------------ | ------- | -------------------------------------------------------- |
| `label`       | `ReactNode`              | -       | 链接文字（必填）                                         |
| `type`        | `'link'`                 | -       | 在导航栏上必填，在 `children` 中不需要                   |
| `href`        | `string`                 | -       | 链接地址                                                 |
| `description` | `ReactNode`              | -       | 文字下方的描述，最多显示两行，仅用于 `children`          |
| `component`   | `ElementType`            | `'a'`   | 用于渲染链接的组件                                       |
| `active`      | `boolean`                | `false` | 是否为当前页面                                           |
| `disabled`    | `boolean`                | `false` | 是否禁用                                                 |
| `onSelect`    | `(event: Event) => void` | -       | 点击时触发，调用 `event.preventDefault()` 可保持面板展开 |
| `leading`     | `ReactNode`              | -       | 文字前的内容                                             |
| `trailing`    | `ReactNode`              | -       | 文字后的内容，会取代默认的箭头                           |
| `className`   | `ClassValue`             | -       | 链接 class                                               |

### 子组件

| 组件                                                      | 说明                                                                                                  |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `NavigationMenuRoot`                                      | 根元素 `<nav>`，支持 `value`、`defaultValue`、`onValueChange`、`delayDuration` 和 `skipDelayDuration` |
| `NavigationMenuList`                                      | 导航项列表                                                                                            |
| `NavigationMenuItem`                                      | 包裹一个链接，或一个触发按钮及其面板内容，`value` 为该项的标识                                        |
| `NavigationMenuTrigger`                                   | 展开面板的按钮，支持 `leading` 和 `trailing`                                                          |
| `NavigationMenuLink`                                      | 导航栏上的链接                                                                                        |
| `NavigationMenuContent`                                   | 面板内容，可放置任意元素                                                                              |
| `NavigationMenuChildList` / `NavigationMenuChildListItem` | 面板中的列表及列表项，默认两列                                                                        |
| `NavigationMenuChildLink`                                 | 面板中的链接，支持 `description`                                                                      |
| `NavigationMenuIndicator`                                 | 已展开的触发按钮下方的小箭头                                                                          |
| `NavigationMenuViewport`                                  | 面板容器，在导航栏下方居中显示                                                                        |

### classNames 插槽

| Slot                 | 对应元素                                                 |
| -------------------- | -------------------------------------------------------- |
| `root`               | 根元素 `<nav>`，会被 `className` 取代                    |
| `list`               | 导航项列表                                               |
| `item`               | 导航栏上的 `<li>`                                        |
| `trigger`            | 触发按钮                                                 |
| `triggerIcon`        | 触发按钮默认的箭头                                       |
| `link`               | 导航栏上的链接                                           |
| `linkIcon`           | 导航栏上链接默认的箭头                                   |
| `itemIcon`           | 导航栏和面板中链接的 `leading`，以及面板中链接默认的箭头 |
| `content`            | 面板内容                                                 |
| `subList`            | 面板中的列表                                             |
| `subItem`            | 面板中的 `<li>`                                          |
| `subLink`            | 面板中的链接                                             |
| `subLinkContent`     | 文字和描述的容器                                         |
| `subLinkLabel`       | 面板中链接的文字                                         |
| `subLinkDescription` | 面板中链接的描述                                         |
| `viewportRoot`       | 用于定位面板的元素                                       |
| `viewport`           | 面板，包括边框、背景和阴影                               |
| `indicator`          | 小箭头的容器                                             |
| `arrow`              | 已展开的触发按钮下方的小箭头                             |

## 无障碍

- 根元素是名为 “Main” 的 `<nav>`。页面中有多个导航时，请分别设置 `aria-label`。
- 用 `Tab` 或方向键在导航项间移动，按 `Enter` 或 `Space` 展开或关闭面板。面板展开后，在触发按钮上按 `↓` 或 `Tab` 进入面板，按 `Esc` 关闭。
- 使用鼠标时悬停即可展开，使用触屏或键盘时通过点击或按键展开。点击已展开的触发按钮会关闭面板。
- 触发按钮或链接只有图标时，请为其设置 `aria-label`。

## 注意事项

- 面板不通过 Portal 渲染，会被设置了 `overflow: hidden` 的父元素裁剪。
- 目前只提供横向布局的样式。
- `ConfigProvider` 不支持配置 `NavigationMenu`。
