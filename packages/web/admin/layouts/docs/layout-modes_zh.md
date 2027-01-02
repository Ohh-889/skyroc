# 布局模式与响应式

[English](./layout-modes.md) | 简体中文 · [Layouts](../README_zh.md)

## 选择布局模式

主题的 `layout.mode` 决定同一棵菜单树在页头和侧栏中如何排布。要让管理端和门户各自使用一套菜单，请在[接入指南](./getting-started_zh.md#增加一套布局)中查看菜单分类和 `categoryKey`。

| 模式                           | 页头             | 侧栏                             |
| ------------------------------ | ---------------- | -------------------------------- |
| `vertical`（默认）             | 折叠按钮和面包屑 | 全部菜单                         |
| `vertical-mix`                 | 面包屑           | 一级菜单，二级及以下在展开面板中 |
| `vertical-hybrid-header-first` | 一级菜单         | 二级菜单，三级及以下在展开面板中 |
| `horizontal`                   | 全部菜单         | 无                               |
| `top-hybrid-sidebar-first`     | 二级及以下       | 一级菜单                         |
| `top-hybrid-header-first`      | 一级菜单         | 二级及以下                       |

以“系统管理 → 权限管理 → 角色列表”为例。要在页头切换“系统管理”，同时在侧栏看到完整的权限菜单树，选 `top-hybrid-header-first`。如果希望侧栏只列出“权限管理”等二级分组，选 `vertical-hybrid-header-first`，点击分组后再从面板进入“角色列表”。

面包屑只在桌面端的 `vertical` 和 `vertical-mix` 中显示。`header.breadcrumb.visible` 控制面包屑是否显示，`header.breadcrumb.showIcon` 控制图标。

## 切换布局

在主题抽屉的布局页选择模式，或在组件中调用 [`useTheme()`](../../theme/README_zh.md) 的 `setThemeLayout(mode)`。切换模式会保留当前的 `layout.scrollMode`。

```tsx
import { useAdminState } from '@shell/layouts';
import { useTheme } from '@shell/theme';
import { Button } from 'antd';

export const HeaderMenuButton = () => {
  const { isMobile } = useAdminState();
  const { setThemeLayout } = useTheme();

  function handleClick() {
    setThemeLayout('top-hybrid-header-first');
  }

  return (
    <Button
      disabled={isMobile}
      onClick={handleClick}
    >
      将一级菜单移到页头
    </Button>
  );
};
```

## 一级菜单的点击行为

在 `vertical-mix` 和三种 `hybrid` 模式下，点击没有子项的一级菜单会直接跳转。有子项时默认只切换子菜单，当前页面保持不变。路由对应的选中菜单改变后，临时选择会重置。

要让一级菜单直接打开第一个可用页面，在三种 `hybrid` 模式下开启 `sider.autoSelectFirstMenu`。系统按菜单顺序向下查找，跳过分割线和外链。找不到页面时仍只切换子菜单。`vertical-mix` 忽略此设置。

## 侧栏宽度与折叠

通过 [`useAdminState()`](./api_zh.md#useadminstate) 的 `toggleSiderCollapse()` 切换折叠状态，或用 `setSiderCollapse(true)` 收起侧栏。下表列出 [`AdminLayout`](../AdminLayout.tsx) 计算桌面侧栏宽度时读取的主题字段，单位为 px。

| 模式                                                                       | 展开             | 折叠                      |
| -------------------------------------------------------------------------- | ---------------- | ------------------------- |
| `vertical`、`top-hybrid-header-first`                                      | `sider.width`    | `sider.collapsedWidth`    |
| `vertical-mix`、`vertical-hybrid-header-first`、`top-hybrid-sidebar-first` | `sider.mixWidth` | `sider.mixCollapsedWidth` |
| `horizontal`                                                               | 无侧栏           | 无侧栏                    |

- 两种 `header-first` 模式下，当前一级菜单没有子项时，侧栏宽度为 0。
- 在 `vertical-mix` 和 `vertical-hybrid-header-first` 下，未固定的子菜单面板浮在内容上方。固定后，只有面板有菜单时，侧栏才额外占用 `sider.mixChildMenuWidth`。例如，按[默认设置](../../theme/config/default.ts)，`vertical-mix` 展开并固定有内容的面板后占用 `90 + 200 = 290px`。
- 点击面板的图钉或调用 `toggleMixSiderFixed()` 即可切换固定状态。[AdminEffect](../state/AdminEffect.tsx) 在布局挂载时从存储恢复一次 `mixSiderFixed`，每次改变后立即保存。

如果主题抽屉里调整混合菜单宽度后没有效果，先核对上表。`top-hybrid-header-first` 读取的是 `sider.width`，可以在 `vertical` 模式下调整，也可以在组件中用 `useTheme()` 返回的 `setSettings({ sider: { ...sider, width: 260 } })` 更新。保留 `...sider`，避免覆盖其他侧栏设置。

## 移动端切换

视口宽度小于 576px 时，`isMobile` 变为 `true`。布局先备份当前模式和折叠状态，再切到 `vertical` 并收起侧栏。展开后侧栏浮在页面上方，点击遮罩可收起。宽度恢复到 576px 及以上时，布局恢复备份的两项设置并清除备份。

[主题抽屉](../modules/theme-drawer/components/LayoutModeCard.tsx) 在移动端会忽略布局切换。`setThemeLayout` 本身不检查窗口宽度，自定义按钮要像上例一样检查 `isMobile`。

## 菜单挂载位置

[AdminHeader](../modules/admin-header/AdminHeader.tsx) 和 [AdminSider](../modules/AdminSider.tsx) 提供容器，[AdminMenu](../modules/admin-menu/AdminMenu.tsx) 根据布局模式分配菜单层级。移动端和桌面端使用不同的侧栏元素。[MenuPortal](../modules/admin-menu/components/MenuPortal.tsx) 用设备类型和容器标识组合成 `key`，切换时将菜单重新挂到新容器。

如果菜单在窗口缩放后消失，先检查容器和 Portal 是否同步切换。新增布局模式涉及的其他文件见[开发与维护](./development_zh.md)。
