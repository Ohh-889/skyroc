# Layout modes and responsive behavior

English | [简体中文](./layout-modes_zh.md) · [Layouts](../README.md)

## Choose a layout mode

The theme's `layout.mode` determines how the header and sidebar share a menu tree. For separate admin and portal menus, see menu categories and `categoryKey` in the [setup guide](./getting-started.md#add-another-layout).

| Mode                           | Header                         | Sidebar                                                |
| ------------------------------ | ------------------------------ | ------------------------------------------------------ |
| `vertical` (default)           | Collapse button and breadcrumb | Full menu                                              |
| `vertical-mix`                 | Breadcrumb                     | First level, with deeper levels in an expanding panel  |
| `vertical-hybrid-header-first` | First level                    | Second level, with deeper levels in an expanding panel |
| `horizontal`                   | Full menu                      | None                                                   |
| `top-hybrid-sidebar-first`     | Second level and below         | First level                                            |
| `top-hybrid-header-first`      | First level                    | Second level and below                                 |

Consider System → Permissions → Roles. Choose `top-hybrid-header-first` to select System in the header and see the full Permissions tree in the sidebar. Choose `vertical-hybrid-header-first` to show only groups such as Permissions in the sidebar, then click a group to open Roles from its panel.

The breadcrumb only appears on desktop in `vertical` and `vertical-mix`. Use `header.breadcrumb.visible` to show or hide it and `header.breadcrumb.showIcon` to control its icons.

## Switch layouts

Select a mode in the layout section of the theme drawer or call `setThemeLayout(mode)` from [`useTheme()`](../../theme/README.md) in a component. Switching modes preserves the current `layout.scrollMode`.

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
      Move the top-level menu to the header
    </Button>
  );
};
```

## Top-level menu clicks

In `vertical-mix` and the three `hybrid` modes, clicking a top-level item without children navigates immediately. By default, clicking one with children switches the submenu and leaves the current page open. Temporary selections reset when the menu item selected by the route changes.

To open the first available page on click, enable `sider.autoSelectFirstMenu` in any of the three `hybrid` modes. The menu searches each branch in order, skipping dividers and external links. If it finds no page, only the submenu changes. `vertical-mix` ignores this setting.

## Sidebar width and collapse

Call `toggleSiderCollapse()` from [`useAdminState()`](./api.md#useadminstate) to toggle the sidebar or `setSiderCollapse(true)` to collapse it. [`AdminLayout`](../AdminLayout.tsx) uses these theme fields to calculate desktop sidebar widths in pixels.

| Mode                                                                       | Expanded         | Collapsed                 |
| -------------------------------------------------------------------------- | ---------------- | ------------------------- |
| `vertical`, `top-hybrid-header-first`                                      | `sider.width`    | `sider.collapsedWidth`    |
| `vertical-mix`, `vertical-hybrid-header-first`, `top-hybrid-sidebar-first` | `sider.mixWidth` | `sider.mixCollapsedWidth` |
| `horizontal`                                                               | No sidebar       | No sidebar                |

- In both `header-first` modes the sidebar width drops to zero when the active top-level item has no children.
- In `vertical-mix` and `vertical-hybrid-header-first`, an unpinned submenu panel floats above the content. Pinning it adds `sider.mixChildMenuWidth` to the sidebar width only when the panel has items. With the [default settings](../../theme/config/default.ts), an expanded `vertical-mix` sidebar with a populated, pinned panel takes up `90 + 200 = 290px`.
- Click the pin in the panel or call `toggleMixSiderFixed()` to change the pin state. [AdminEffect](../state/AdminEffect.tsx) restores `mixSiderFixed` from storage once when the layout mounts and saves changes immediately.

If adjusting the mixed menu width in the theme drawer has no effect, check the table above. The `top-hybrid-header-first` sidebar reads `sider.width`. Adjust it in `vertical` mode or use `setSettings({ sider: { ...sider, width: 260 } })` with `setSettings` and `sider` from `useTheme()`. Spread `...sider` to preserve the other sidebar settings.

## Mobile behavior

Below 576px, `isMobile` becomes `true`. The layout saves the current mode and collapse state, switches to `vertical` and collapses the sidebar. Opening the sidebar overlays it on the page. Tap the backdrop to close it. At 576px or wider, the layout restores both settings and clears the backup.

The [theme drawer](../modules/theme-drawer/components/LayoutModeCard.tsx) ignores mode changes on mobile. The `setThemeLayout` action has no viewport check, so custom buttons should check `isMobile` as in the example above.

## Menu mount points

[AdminHeader](../modules/admin-header/AdminHeader.tsx) and [AdminSider](../modules/AdminSider.tsx) provide containers. [AdminMenu](../modules/admin-menu/AdminMenu.tsx) assigns menu levels to them according to the layout mode. Mobile and desktop use different sidebar elements. [MenuPortal](../modules/admin-menu/components/MenuPortal.tsx) combines the device type and container identifier in its `key` so the menu remounts in the new container when they change.

If a menu disappears after resizing the window, check that the portal switches with its container. See [development and maintenance](./development.md) for the other files involved in adding a mode.
