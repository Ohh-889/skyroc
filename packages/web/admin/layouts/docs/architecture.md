# Architecture and data flow

English | [简体中文](./architecture_zh.md) · [Layouts](../README.md)

Consider the [order list and detail routes](../README.md#add-a-page-to-the-menu). On `/orders/42?from=list` the sidebar highlights “Orders”, the tab says “Order details” and the page receives `42`. The same navigation produces all three results, each using a different path.

## Opening an order detail page

### 1. Build the menu and index

Before rendering, the host calls [`setupAdminLayouts`](../setup.ts) with its route tree, menu categories, storage adapter and dynamic menu loader. Once the authentication module has the user, it calls [`initMenus(userInfo)`](../features/menus/use-menus.ts) to generate that user's menus.

Static mode reads `staticData` from frontend routes. In dynamic mode the [built-in loader](../features/menus/dynamic-routes.ts) converts the backend's `/orders/:id` to `/orders/$id` and filters it against the frontend route tree to avoid links to missing pages. Both sources and any extra nodes go through [one generator](../features/menus/menu-generator.tsx).

The generator checks roles first. For an authorized page, it indexes the path and visits the children before checking `menu.hide` to decide whether to return a visible entry. This keeps hidden detail pages available for lookup and skips unauthorized branches before indexing them.

| Result                | Order example                             | Consumers                                                 |
| --------------------- | ----------------------------------------- | --------------------------------------------------------- |
| `allMenus`            | Shows only `/orders`                      | Menu rendering and search                                 |
| `quickReferenceMenus` | Contains both `/orders` and `/orders/$id` | Route lookup, dynamic access checks, tabs and breadcrumbs |

The static guard checks roles along the matched route chain. The dynamic guard relies on the index, so the backend must also return any hidden detail pages the user can visit. See [menus and permissions](./menus.md) for both configurations.

### 2. Resolve the current location

[`useRoute()`](../features/use-route.ts) reads paths and parameters from the deepest route match. [`useAdminMenus()`](../state/menus/use-admin-menus.tsx) uses the `categoryKey` from `AdminLayout` to select the category and look up the page within it.

| Value             | This navigation        | Used for                                            |
| ----------------- | ---------------------- | --------------------------------------------------- |
| `originPath`      | `/orders/$id`          | Menu index lookup and the default single tab        |
| `pathname`        | `/orders/42`           | React instance identity in single-tab mode          |
| `fullPath`        | `/orders/42?from=list` | Tab ID and cache key with `tab.multi` enabled       |
| `menu.activeMenu` | `/orders`              | Highlighting the list entry on a hidden detail page |

That leaves `currentMenu` pointing to the detail page while `selectedKey` points to the list. The [breadcrumb](../modules/admin-header/components/Breadcrumb.tsx) builds the ancestor trail from the selection and appends the current detail page. The [tab bar](../modules/admin-tab/AdminTab.tsx) creates or updates the tab with the detail page's own metadata.

### 3. Switch to another order

With both `tab.multi` and `keepAlive` enabled on the detail route, switching from order 42 to order 43 makes [`AdminContent`](../modules/AdminContent.tsx) hide order 42 and retain its route snapshot. If both pages read the live router, the hidden page's `Outlet` and route hooks would also see order 43.

Each cached page therefore gets its own router copy. Its `stores` expose the location and matches from the last time that page was active. Closing the tab removes the corresponding entry. On a browser reload, only the stored tab data can be restored, and the pages mount again. See [tab IDs and cache keys](./tabs-and-cache.md#tab-ids-and-cache-keys).

## How the layout fits together

[`AdminLayout`](../AdminLayout.tsx) reads [theme settings](../../theme/README.md) and [runtime state](../state/use-admin-state.ts) to determine sidebar widths, visible regions and scrolling. It supplies the header, sidebar, tabs and content to the [layout frame](../materials/README.md).

The header and sidebar provide mount points. [`AdminMenu`](../modules/admin-menu/AdminMenu.tsx) selects the current mode and uses portals to mount each menu level in its container. Switching [layout modes](./layout-modes.md) redistributes the levels while reusing the generated menus and index.

## Where a change belongs

| Task                                                                    | Owner                                                | Reason                                                                                    |
| ----------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Connect a business API, choose a sign-in redirect or replace the avatar | Host [configuration and slots](./getting-started.md) | The shell can move to another app without importing host code                             |
| Change default layout preferences                                       | [Theme module](../../theme/README.md)                | It manages defaults and persists theme settings                                           |
| Change menu and tab rules or page interaction state                     | `layouts/features` and `layouts/state`               | Guards and APIs outside React share menu, tab and badge data through the same Jotai store |
| Adjust slot positions, scrolling or tab styles                          | [`materials`](../materials/README.md)                | Base components take props and events independently of routing and permissions            |

See [development and maintenance](./development.md) for specific files, related edits and verification steps.
