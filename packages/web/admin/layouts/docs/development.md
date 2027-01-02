# Development and maintenance

English | [简体中文](./development_zh.md) · [Layouts](../README.md)

Review the [architecture and data flow](./architecture.md), then use the table to locate the code to change. Follow the [verification steps](#verification) for the affected behavior.

## Source map

| Change                                   | Files                                                                                                                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Startup options                          | [setup.ts](../setup.ts)                                                                                                                                            |
| Layout composition and sidebar width     | [AdminLayout.tsx](../AdminLayout.tsx)                                                                                                                              |
| Slots                                    | Types and provider in [context.tsx](../context.tsx), prop forwarding in [AdminLayout.tsx](../AdminLayout.tsx), then the component that uses the slot               |
| Menu generation, order and index         | [menu-generator.tsx](../features/menus/menu-generator.tsx)                                                                                                         |
| Backend field conversion                 | [dynamic-routes.ts](../features/menus/dynamic-routes.ts), [route.d.ts](../../types/api/route.d.ts)                                                                 |
| Permissions                              | [permissions.ts](../features/menus/permissions.ts), [use-menus.ts](../features/menus/use-menus.ts)                                                                 |
| Menu titles, icons and badges            | [menu-renderer.tsx](../features/menus/menu-renderer.tsx), [MenuBadge.tsx](../features/menus/MenuBadge.tsx), [badge state](../state/menus/use-admin-menu-badges.ts) |
| Selection, expansion and menu navigation | [use-admin-menus.tsx](../state/menus/use-admin-menus.tsx)                                                                                                          |
| Menus for each layout mode               | [admin-menu](../modules/admin-menu), starting at [AdminMenu.tsx](../modules/admin-menu/AdminMenu.tsx)                                                              |
| Tab rules, tab bar and context menu      | [use-admin-tab.ts](../state/tabs/use-admin-tab.ts), [shared.tsx](../state/tabs/shared.tsx), [admin-tab](../modules/admin-tab)                                      |
| Page cache and transitions               | [AdminContent.tsx](../modules/AdminContent.tsx)                                                                                                                    |
| Header, breadcrumb and search            | [admin-header](../modules/admin-header), [admin-search](../modules/admin-search)                                                                                   |
| Sidebar and logo                         | [AdminSider.tsx](../modules/AdminSider.tsx), [AdminLogo.tsx](../modules/AdminLogo.tsx), [logo.ts](../modules/shared/logo.ts)                                       |
| Mobile switching and saving before close | [AdminEffect.tsx](../state/AdminEffect.tsx), [AdminTabEffect.tsx](../state/AdminTabEffect.tsx)                                                                     |
| Global layout state                      | [use-admin-state.ts](../state/use-admin-state.ts)                                                                                                                  |
| Theme drawer                             | [theme-drawer](../modules/theme-drawer), [options.tsx](../options.tsx)                                                                                             |
| Skeleton sizes, z-index and tab styles   | [admin-layout](../materials/libs/admin-layout), [page-tab](../materials/libs/page-tab)                                                                             |
| Public exports                           | [index.ts](../index.ts), [materials/index.ts](../materials/index.ts)                                                                                               |

## Files to update together

- For a new **route metadata field**, update [router.d.ts](../../types/app/router.d.ts) and [route.d.ts](../../types/api/route.d.ts), then handle static nodes (`toStaticNodes`) and backend nodes (`toBackendRoute`). Missing either one makes the two modes behave differently.
- For a new **layout mode**, update [union-key.d.ts](../../types/app/union-key.d.ts), [theme.d.ts](../../theme/types/theme.d.ts), [constant.ts](../constant.ts), [options.tsx](../options.tsx), [AdminMenu.tsx](../modules/admin-menu/AdminMenu.tsx), the configuration table in [AdminHeader.tsx](../modules/admin-header/AdminHeader.tsx), and [LayoutMode.tsx](../modules/theme-drawer/modules/layout/LayoutMode.tsx) and [LayoutModeCard.tsx](../modules/theme-drawer/components/LayoutModeCard.tsx) in the drawer.
- For a new **drawer setting**, add its type and default to [`@shell/theme`](../../theme/README.md) first, then update the drawer and the component that reads it.
- When changing **interface text**, update every [language directory](../../i18n/langs).

## Implementation constraints

- Do not import `@/*`, host APIs or `routeTree`. They would break the module when it is copied into a standalone project. Pass business features in through options or slots.
- Process children before checking `menu.hide`. The reverse order removes permission and tab data for pages under a hidden parent.
- Do not render menus directly in the portal containers. Mobile and desktop use different sidebar elements, and [MenuPortal.tsx](../modules/admin-menu/components/MenuPortal.tsx) relies on `key` to remount when they change.
- The snapshots in `AdminContent` depend on TanStack Router's internal `stores` structure. Always run the page cache tests after upgrading the router.
- Menus, tabs and badges use the global Jotai store so that guards and API modules can read them outside React.

Sign-in flows, guard redirects, API field conversion and business slots belong in the host. Add menu, tab and layout behavior here only when it applies to every admin app.

## Verification

### In the repository

Run the layout tests and type check from the Skyroc repository root.

```bash
pnpm --filter @skyroc/web-admin-shell test __tests__/layouts
pnpm --filter @skyroc/web-admin-shell typecheck
```

Tests live in `packages/web/admin/__tests__/layouts` and are not copied into standalone projects.

Run `pnpm --filter admin-example dev`, sign in and check the affected pages below.

| Page                   | Action and expected result                                                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `/function/tab`        | Changing the title updates the tab immediately. The two multi-tab buttons each open a tab, and the sidebar keeps the current highlight |
| `/keep-alive-form`     | Enter some content, switch pages and return. The content is kept. Close and reopen the tab, and it is cleared                          |
| `/multi-menu`          | Switch among the six layouts in the theme drawer. Nested menus expand and navigate in each one                                         |
| `/function/super-page` | Visible only to `R_SUPER`. Other roles are redirected to `/403` when they open it directly                                             |
| Any page               | Narrow the window below 576px to collapse the sidebar. Widen it to restore the layout                                                  |

### In a standalone project

Standalone projects do not include these tests or example pages. First [add a page](../README.md#add-a-page-to-the-menu) and run `pnpm dev` from the project root. Once the route tree is generated, run `pnpm typecheck` in a second terminal. Sign in and verify the menu entry, tab and breadcrumb.
