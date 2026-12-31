# Layout 布局

[English](./README.md) | 简体中文

包含侧边栏、头部、页签、内容区和页脚的应用布局。侧边栏在桌面端可折叠，在小屏幕上变为抽屉。使用 `tailwind-variants` 管理样式。

- **`Layout`**：完整布局，通过属性传入各区域的内容。
- **`LayoutTrigger`**：打开和收起侧边栏的按钮。
- **`LayoutRoot`、`LayoutSidebar`、`LayoutRail`、`LayoutMain`、`LayoutHeader`、`LayoutTab`、`LayoutFooter`**：各个部件，用于自定义结构。

需要用户可调整大小的面板时，请使用 [`Resizable`](../resizable)；需要在页面上方打开面板时，请使用 [`Drawer`](../drawer)。

## 使用

侧边栏默认收起，设置 `defaultOpen` 可默认展开。布局会填满父元素的高度，请为父元素设置高度。

```tsx
import { Layout, LayoutTrigger } from '@skyroc/web-ui';

const Demo = () => (
  <div className="h-screen">
    <Layout
      defaultOpen
      footer={<div className="border-t p-4">页脚</div>}
      sidebar={<nav className="p-2">菜单</nav>}
      header={
        <div className="flex h-12 items-center gap-2 px-4">
          <LayoutTrigger aria-label="切换侧边栏" />
          控制台
        </div>
      }
    >
      <div className="flex-1 p-4">内容</div>
    </Layout>
  </div>
);
```

### 变体

| 变体       | 外观                                       |
| ---------- | ------------------------------------------ |
| `sidebar`  | 侧边栏紧邻内容区，以边框分隔（默认）       |
| `floating` | 侧边栏为四周留白的卡片                     |
| `inset`    | 页面背景使用侧边栏颜色，内容区为其中的卡片 |

### 折叠方式

| 折叠方式    | 收起时                               |
| ----------- | ------------------------------------ |
| `offcanvas` | 侧边栏滑出可视区域（默认）           |
| `icon`      | 侧边栏缩小到 `collapsedSidebarWidth` |

使用 `icon` 时，可向 `sidebar` 传入函数，在收起时显示精简菜单。

```tsx
<Layout
  collapsible="icon"
  sidebar={({ collapsed }) => (
    <nav className="flex flex-col gap-1 p-2">
      <a
        aria-label="首页"
        className="flex items-center gap-2"
        href="/"
      >
        <Home />
        {collapsed ? null : '首页'}
      </a>
    </nav>
  )}
>
  内容
</Layout>
```

### 受控

```tsx
const [open, setOpen] = useState(true);

<Layout
  open={open}
  sidebar={<Menu />}
  onOpenChange={setOpen}
>
  内容
</Layout>;
```

### 自定义结构

`Layout` 无法满足结构需求时，可自行组合各部件。`LayoutSidebar`、`LayoutRail`、`LayoutTrigger` 必须放在 `LayoutRoot` 内。`variant`、`collapsible`、`side` 不会自动继承，请为每个支持它们的部件传入相同的值。

```tsx
<LayoutRoot
  collapsible="icon"
  side="left"
  variant="inset"
>
  <LayoutSidebar
    collapsible="icon"
    variant="inset"
  >
    <Menu />
    <LayoutRail
      collapsible="icon"
      variant="inset"
    />
  </LayoutSidebar>
  <LayoutMain
    collapsible="icon"
    variant="inset"
  >
    <LayoutHeader>
      <LayoutTrigger aria-label="切换侧边栏" />
    </LayoutHeader>
    内容
  </LayoutMain>
</LayoutRoot>
```

## API

### Layout

| 属性                    | 类型                                                              | 默认值        | 说明                                                           |
| ----------------------- | ----------------------------------------------------------------- | ------------- | -------------------------------------------------------------- |
| `sidebar`               | `ReactNode \| ((props: LayoutSidebarChildrenProps) => ReactNode)` | -             | 侧边栏内容，函数会接收 `collapsed`、`collapsedWidth` 和 `size` |
| `header`                | `ReactNode`                                                       | -             | 头部内容                                                       |
| `tab`                   | `ReactNode`                                                       | -             | 头部与主内容之间的内容                                         |
| `children`              | `ReactNode`                                                       | -             | 主内容                                                         |
| `footer`                | `ReactNode`                                                       | -             | 页脚内容                                                       |
| `variant`               | `'sidebar' \| 'floating' \| 'inset'`                              | `'sidebar'`   | 外观                                                           |
| `collapsible`           | `'offcanvas' \| 'icon'`                                           | `'offcanvas'` | 侧边栏的折叠方式                                               |
| `side`                  | `'left' \| 'right'`                                               | `'left'`      | 侧边栏所在的一侧                                               |
| `size`                  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'`                   | `'md'`        | 字号与间距，同时按比例缩放侧边栏宽度                           |
| `open`                  | `boolean`                                                         | -             | 侧边栏是否展开（受控）                                         |
| `defaultOpen`           | `boolean`                                                         | `false`       | 侧边栏初始是否展开（非受控）                                   |
| `onOpenChange`          | `(open: boolean) => void`                                         | -             | 桌面端侧边栏展开或收起时触发                                   |
| `sidebarWidth`          | `number`                                                          | `240`         | 侧边栏宽度，以 `md` 尺寸下的 px 为准                           |
| `collapsedSidebarWidth` | `number`                                                          | `50`          | `icon` 方式收起后的宽度，以 `md` 尺寸下的 px 为准              |
| `ui`                    | `LayoutUi`                                                        | -             | 各部分的 class，见下表                                         |

### ui 插槽

| 插槽                | 元素                         |
| ------------------- | ---------------------------- |
| `root`              | 最外层容器                   |
| `sidebarRoot`       | 桌面端侧边栏容器             |
| `sidebarGapHandler` | 为侧边栏预留宽度的占位元素   |
| `sidebarWrapper`    | 负责滑动或缩小的定位容器     |
| `sidebar`           | 桌面端放置侧边栏内容的容器   |
| `mobileRoot`        | 小屏幕上的抽屉               |
| `rail`              | 侧边栏边缘用于切换的窄条     |
| `main`              | 头部、页签、内容和页脚的容器 |
| `header`            | 头部                         |
| `tab`               | 页签区域                     |
| `footer`            | 页脚                         |

### LayoutTrigger

同时支持 `ButtonIcon` 除 `color` 以外的属性，`size` 为按钮尺寸。

### LayoutRoot

支持 `Layout` 中控制侧边栏的属性，以及 `className`。`children` 可以是接收 `open` 的函数。

## 无障碍

- `LayoutTrigger` 没有默认名称，请务必添加 `aria-label`。
- 侧边栏边缘的窄条只能用鼠标操作，请同时提供 `LayoutTrigger`。
- 内容区是 `<main>` 元素，不要在其中再放置 `<main>`。
- 侧边栏本身没有角色，请将菜单放在 `<nav>` 中。

## 注意事项

- `LayoutTrigger` 的 `onClick` 会被忽略，请使用 `Layout` 的 `onOpenChange` 响应变化。
- 屏幕宽度不超过 768px 时，侧边栏变为抽屉并使用独立的状态，不受 `open`、`defaultOpen` 和 `onOpenChange` 影响，点击菜单链接后也不会自动关闭。
- 在抽屉中，传给 `sidebar` 的函数接收的仍是桌面端状态，因此即使空间足够显示完整菜单，`collapsed` 也可能为 `true`。
- `ui.mobile`、`ui.mobileOverlay` 和 `ui.trigger` 不生效。抽屉请使用 `ui.mobileRoot`，`LayoutTrigger` 请使用 `className`。
- `Layout` 没有 `className`，请使用 `ui.root`。
- `ConfigProvider` 的 `layout` 可统一设置所有布局的 `collapsible`、`side`、`size`、`ui` 和 `variant`。
