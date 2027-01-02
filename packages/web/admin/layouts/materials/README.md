# Layout materials

English | [简体中文](./README_zh.md) · [Layouts](../README.md)

Use the [layout frame](#adminlayout) and [individual tab](#pagetab) from `@shell/layouts/materials` independently of the router, permissions and theme state. For generated menus, tab management and page caching, use [`AdminLayout` from `@shell/layouts`](../docs/api.md#adminlayout).

| Export                | Purpose                                                                                                                                |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `AdminLayout`         | Layout skeleton, described below                                                                                                       |
| `PageTab`             | A single tab                                                                                                                           |
| `LAYOUT_SCROLL_EL_ID` | Default element ID of the scroll container in both scroll modes. Pass it to `document.getElementById()` to control the scroll position |
| `LAYOUT_MAX_Z_INDEX`  | Maximum z-index of the layout, `100`                                                                                                   |

## AdminLayout

Give the parent a height and keep the sidebar state in the caller. The alias `LayoutFrame` distinguishes the frame from the admin shell component with the same name.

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
      Header={<button onClick={toggleSidebar}>Toggle sidebar</button>}
      Sider={<nav>Contents</nav>}
      siderCollapse={collapsed}
      updateSiderCollapse={toggleSidebar}
    >
      <article>Preview</article>
    </LayoutFrame>
  );
};
```

`AdminLayoutProps` only requires `updateSiderCollapse: () => void`, called when the mobile overlay is clicked.

| Prop                                                                                                             | Default               | Purpose                                                                            |
| ---------------------------------------------------------------------------------------------------------------- | --------------------- | ---------------------------------------------------------------------------------- |
| `children`, `Header`, `Tab`, `Sider`, `Footer`                                                                   | None                  | `ReactNode` for each area. Omitted areas are not shown                             |
| `mode`                                                                                                           | `vertical`            | `vertical` gives the sidebar full height, `horizontal` gives the header full width |
| `scrollMode`                                                                                                     | `content`             | `content` scrolls the content area, `wrapper` scrolls the whole layout             |
| `scrollElId`                                                                                                     | `LAYOUT_SCROLL_EL_ID` | ID of the scroll container                                                         |
| `headerHeight`, `tabHeight`, `footerHeight`                                                                      | `56`, `44`, `48`      | Heights in px                                                                      |
| `siderWidth`, `siderCollapsedWidth`                                                                              | `220`, `64`           | Sidebar widths in px                                                               |
| `headerVisible`, `tabVisible`, `siderVisible`, `footerVisible`                                                   | `true`                | Visibility                                                                         |
| `fixedTop`                                                                                                       | `true`                | Fixes the header and tab bar                                                       |
| `fixedFooter`, `rightFooter`                                                                                     | Unset, `false`        | Fixes the footer, and keeps it clear of the sidebar in `horizontal` mode           |
| `siderCollapse`                                                                                                  | `false`               | Collapses the sidebar                                                              |
| `isMobile`                                                                                                       | Unset                 | Turns the sidebar into an overlay with a mask                                      |
| `fullContent`                                                                                                    | Unset                 | Hides the header, sidebar and footer                                               |
| `maxZIndex`                                                                                                      | `LAYOUT_MAX_Z_INDEX`  | Upper limit for the z-index of each area                                           |
| `commonClass`                                                                                                    | `transition-all-300`  | Class added to every area                                                          |
| `headerClass`, `tabClass`, `siderClass`, `mobileSiderClass`, `contentClass`, `footerClass`, `scrollWrapperClass` | None                  | Class of each area                                                                 |

`scrollElClass` is declared in the types but has no effect.

With `mode="horizontal"` and `scrollMode="wrapper"` the header and tab bar stay fixed even when `fixedTop` is false. The shell builds [six menu layouts](../docs/layout-modes.md) on the two frame orientations.

## PageTab

`PageTabProps` requires `onClick: () => void` and `prefix: ReactNode`. The rest is optional. The component also accepts other `div` attributes except `onMouseUp`.

| Prop                                        | Default      | Purpose                                                                        |
| ------------------------------------------- | ------------ | ------------------------------------------------------------------------------ |
| `mode`                                      | `chrome`     | `chrome`, `button` or `slider`                                                 |
| `active`, `darkMode`                        | Unset        | Active and dark styles                                                         |
| `activeColor`                               | `#1890ff`    | Active color                                                                   |
| `closable`, `handleClose`                   | `true`, none | Shows the close icon and handles its click. Closing does not trigger `onClick` |
| `suffix`                                    | Close icon   | Replaces the close icon                                                        |
| `children`, `className`, `style`            | None         | Content and styles                                                             |
| `chromeClass`, `buttonClass`, `sliderClass` | None         | Class added only in the matching mode                                          |

`commonClass` in `PageTabProps` has no effect.

## Types and source

`LayoutMode`, `LayoutScrollMode` and `PageTabMode` specify the frame orientation, scroll behavior and tab style. `Slots`, `AdminLayoutContentConfig` and `AdminLayoutFooterConfig` are parts of `AdminLayoutProps`. `ButtonTabProps` is `PageTabProps` plus `div` attributes. `LayoutCssVars`, `LayoutCssVarsProps`, `PageTabCssVars` and `PageTabCssVarsProps` describe the internal `--soy-*` CSS variables.

[Exports](./index.ts) · [Types](./types/index.ts) · [Layout implementation](./libs/admin-layout/index.tsx) · [Tab implementation](./libs/page-tab/index.tsx)
