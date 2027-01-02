# 布局基础组件

[English](./README.md) | 简体中文 · [Layouts](../README_zh.md)

`@shell/layouts/materials` 提供[布局骨架](#adminlayout)和[单个标签页](#pagetab)，可以在没有路由、权限和主题状态的页面中使用。需要自动生成菜单、管理标签或缓存页面时，使用 [`@shell/layouts` 的 `AdminLayout`](../docs/api_zh.md#adminlayout)。

| 导出                  | 作用                                                                                               |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| `AdminLayout`         | 布局骨架，见下表                                                                                   |
| `PageTab`             | 单个标签页                                                                                         |
| `LAYOUT_SCROLL_EL_ID` | 滚动容器的默认元素 ID，两种滚动模式均适用。可用 `document.getElementById()` 获取容器并调整滚动位置 |
| `LAYOUT_MAX_Z_INDEX`  | 布局的最大层级，`100`                                                                              |

## AdminLayout

让父容器提供高度，由调用方管理侧栏状态。下面把骨架命名为 `LayoutFrame`，以区分两个入口导出的同名组件。

```tsx
import { AdminLayout as LayoutFrame } from '@shell/layouts/materials';
import { useState } from 'react';

export const Preview = () => {
  const [collapsed, setCollapsed] = useState(false);

  function toggleSidebar() {
    setCollapsed(value => !value);
  }

  return (
    <LayoutFrame
      Header={<button onClick={toggleSidebar}>切换侧栏</button>}
      Sider={<nav>目录</nav>}
      siderCollapse={collapsed}
      updateSiderCollapse={toggleSidebar}
    >
      <article>预览内容</article>
    </LayoutFrame>
  );
};
```

`AdminLayoutProps` 中只有 `updateSiderCollapse: () => void` 必填，在点击移动端遮罩时调用。

| 属性                                                                                                             | 默认值                | 作用                                                   |
| ---------------------------------------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------ |
| `children`、`Header`、`Tab`、`Sider`、`Footer`                                                                   | 无                    | 各区域的 `ReactNode`，未传的区域不显示                 |
| `mode`                                                                                                           | `vertical`            | `vertical` 时侧栏占满高度，`horizontal` 时页头占满宽度 |
| `scrollMode`                                                                                                     | `content`             | `content` 滚动内容区，`wrapper` 滚动整个布局           |
| `scrollElId`                                                                                                     | `LAYOUT_SCROLL_EL_ID` | 滚动容器的 ID                                          |
| `headerHeight`、`tabHeight`、`footerHeight`                                                                      | `56`、`44`、`48`      | 高度，单位 px                                          |
| `siderWidth`、`siderCollapsedWidth`                                                                              | `220`、`64`           | 侧栏宽度，单位 px                                      |
| `headerVisible`、`tabVisible`、`siderVisible`、`footerVisible`                                                   | `true`                | 是否显示                                               |
| `fixedTop`                                                                                                       | `true`                | 固定页头和标签栏                                       |
| `fixedFooter`、`rightFooter`                                                                                     | 未设置、`false`       | 固定页脚，`horizontal` 模式下让页脚避开侧栏            |
| `siderCollapse`                                                                                                  | `false`               | 折叠侧栏                                               |
| `isMobile`                                                                                                       | 未设置                | 侧栏改为带遮罩的浮层                                   |
| `fullContent`                                                                                                    | 未设置                | 隐藏页头、侧栏和页脚                                   |
| `maxZIndex`                                                                                                      | `LAYOUT_MAX_Z_INDEX`  | 各区域层级的上限                                       |
| `commonClass`                                                                                                    | `transition-all-300`  | 添加到各区域的类名                                     |
| `headerClass`、`tabClass`、`siderClass`、`mobileSiderClass`、`contentClass`、`footerClass`、`scrollWrapperClass` | 无                    | 各区域的类名                                           |

`scrollElClass` 只有类型声明，设置后无效。

`mode="horizontal"` 与 `scrollMode="wrapper"` 一起使用时，页头和标签栏始终固定。这里的两种骨架方向可组合出上层的[六种菜单布局](../docs/layout-modes_zh.md)。

## PageTab

`PageTabProps` 必填 `onClick: () => void` 和 `prefix: ReactNode`，其余可选。组件还接受 `div` 的其他属性，`onMouseUp` 除外。

| 属性                                        | 默认值     | 作用                                           |
| ------------------------------------------- | ---------- | ---------------------------------------------- |
| `mode`                                      | `chrome`   | `chrome`、`button` 或 `slider`                 |
| `active`、`darkMode`                        | 未设置     | 选中和深色样式                                 |
| `activeColor`                               | `#1890ff`  | 选中颜色                                       |
| `closable`、`handleClose`                   | `true`、无 | 显示关闭图标及点击回调，关闭时不触发 `onClick` |
| `suffix`                                    | 关闭图标   | 替换关闭图标                                   |
| `children`、`className`、`style`            | 无         | 内容和样式                                     |
| `chromeClass`、`buttonClass`、`sliderClass` | 无         | 仅在对应模式下添加的类名                       |

`commonClass` 在 `PageTabProps` 中没有作用。

## 类型与源码

`LayoutMode`、`LayoutScrollMode` 和 `PageTabMode` 分别限定骨架方向、滚动方式和标签样式。`Slots`、`AdminLayoutContentConfig` 和 `AdminLayoutFooterConfig` 是 `AdminLayoutProps` 的组成部分。`ButtonTabProps` 是 `PageTabProps` 加 `div` 属性。`LayoutCssVars`、`LayoutCssVarsProps`、`PageTabCssVars` 和 `PageTabCssVarsProps` 描述内部的 `--soy-*` CSS 变量。

[公开导出](./index.ts) · [类型声明](./types/index.ts) · [布局实现](./libs/admin-layout/index.tsx) · [标签实现](./libs/page-tab/index.tsx)
