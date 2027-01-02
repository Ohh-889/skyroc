# Menus and permissions

English | [简体中文](./menus_zh.md) · [Layouts](../README.md)

Generated admin projects use [static menus](#static-menus) by default. Use [backend menus](#use-backend-menus) when the server supplies the pages each user may access. Both modes require the corresponding routes in the frontend.

## From routes to menus

After sign-in, the host passes the current user to `initMenus` in `src/features/auth/use-auth.ts`. [`useMenus()`](../features/menus/use-menus.ts) stores two results per category.

| Result                | Contents                                                                                           | Used by                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `menus`               | The visible menu tree, with siblings sorted by `menu.order` in ascending order. The default is `0` | Header, sidebar and menu search                           |
| `quickReferenceMenus` | A path index keyed by route template, including hidden pages the user can access                   | Dynamic route guard, tabs, breadcrumbs and menu selection |

For example, when a user visits `/orders/42`, the index key is `/orders/$id`. The detail page can stay out of the menu, keep its own tab and highlight the order list. [`useAdminMenus()`](../state/menus/use-admin-menus.tsx) finds the detail page in the current layout category and uses `menu.activeMenu` to determine which entry to select and which ancestors to expand.

Menu search waits 300 ms after the last keystroke, then matches titles and their translations in the current language within the active category. It ignores case, surrounding whitespace, hidden pages and dividers.

## Static menus

Configure `staticData` as shown in the [order list and detail page example](../README.md#add-a-page-to-the-menu). Starting at the configured layout route, the [menu generator](../features/menus/menu-generator.tsx) only visits child routes with `staticData`. If an intermediate route lacks `staticData`, the generator skips its entire branch.

- To **hide an entry**, set `menu: { hide: true, activeMenu: '/orders' }` on the detail page. It stays in the index and highlights the list.
- To **restrict access**, declare `permissions` on the relevant routes. The generated guard calls `hasMatchedRoutePermission(matches, userInfo)`. Every level in the matched chain must pass. One matching role per level is enough, and a missing or empty role list allows everyone at that level.

In static mode, `hasAuthorizedRoutePath()` always returns `true`. A missing menu entry alone tells you nothing about direct access. See [route metadata](./api.md#route-metadata) for the available fields.

## Use backend menus

Set `VITE_AUTH_ROUTE_MODE` to `dynamic`. In generated projects, `src/bootstrap.tsx` already passes the following loader to `setupAdminLayouts` as `loadDynamicRoutes`. Fetch your data in `loadBackendRoutes` and return an `Api.Route.BackendRouteResponse`.

```ts
// src/features/menus/dynamic-routes.ts
import { createAdminDynamicRouteLoader } from '@shell/layouts';

import { routeTree } from '@/features/router/routeTree.gen';

export const loadAdminDynamicRoutes = createAdminDynamicRouteLoader({
  routeTree,
  async loadBackendRoutes() {
    // Replace with an API request and convert field names here
    return {
      home: '/home',
      routes: [{ handle: { icon: 'mdi:home', order: 1, title: 'Home' }, id: 1, path: '/home' }]
    };
  }
});
```

**Return both the home page and any hidden pages the user may access.** The `home` field only specifies an address. When the guard calls `hasAuthorizedRoutePath()`, the route must be in the path index and the user must meet its role requirements. Otherwise the guard redirects to `/403`.

For example, if the frontend already has both order pages, add `ordersRoute` to the response's `routes` array.

```ts
const ordersRoute = {
  id: 'orders',
  path: '/orders',
  handle: { roles: ['R_ADMIN'], title: 'Orders' },
  children: [
    {
      id: 'order-detail',
      path: '/orders/:id',
      handle: { activeMenu: '/orders', hideInMenu: true, multiTab: true, title: 'Order details' }
    }
  ]
} satisfies Api.Route.BackendRoutePayload;
```

The [backend route normalizer](../features/menus/dynamic-routes.ts) converts `/orders/:id` to `/orders/$id` before checking the frontend route tree. Return nested `children` in the response. The normalizer does not build a tree from `parentId`. For multiple tabs, keep the backend's `multiTab` in sync with the frontend's `tab.multi`. See [tabs and caching](./tabs-and-cache.md) and the [dynamic route fields](./api.md#dynamic-routes).

## Update a badge

Once the orders menu declares `badge: { valueKey: 'orders.pending', variant: 'error' }`, update the count from an API callback or an event handler without regenerating menus.

```ts
import { clearMenuBadgeValues, setMenuBadgeValue } from '@shell/layouts';

setMenuBadgeValue('orders.pending', 12); // Show the pending count
setMenuBadgeValue('orders.pending', null); // Hide the count
clearMenuBadgeValues(['orders.pending']); // Remove the override and restore the static value
```

Set `showZero: true` to display a count of `0`, which is hidden by default. With `type: 'dot'`, the badge always shows a dot and ignores the count. See [menu badges](./api.md#menu-badges) for all options.

## Add dividers and extra components

`menuNodeCallback` appends children to a node. This static menu example adds a top-level divider under `/(admin)`. The divider is sorted with its siblings and stays out of the path index.

```ts
// src/features/menus/menu-config.ts
import type { MenuNodeCallback } from '@shell/layouts';

export const menuNodeCallback: MenuNodeCallback = routeId => {
  if (routeId !== '/(admin)') return [];

  return [{ id: 'main-divider', menu: { order: 10, type: 'divider' } }];
};
```

To show custom content beside a menu title, register a component that accepts a `GeneratedMenu`. It can appear alongside a badge.

```tsx
// src/features/menus/components/BetaExtra.tsx
import type { GeneratedMenu } from '@shell/layouts';
import { Tag } from 'antd';

const BetaExtra = (props: GeneratedMenu) => {
  const { title } = props;

  return <Tag title={title ?? undefined}>Beta</Tag>;
};

export default BetaExtra;
```

```ts
// src/features/menus/extras.ts
import BetaExtra from './components/BetaExtra';

export const menuExtras = { Beta: BetaExtra };
export type ExtraKey = keyof typeof menuExtras;
```

Set `menu: { extra: 'Beta' }` on a static route or `extra: 'Beta'` in the backend node's `handle`. Unregistered components are ignored.

## Behavior

| Case                                                     | Result                                                                                                                                    |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| The user cannot access a parent                          | The parent and all its children are left out of both the menu and the index                                                               |
| A parent is hidden                                       | The whole branch is hidden, but its accessible children stay in the index                                                                 |
| A backend path does not exist in the frontend            | The node and its children are dropped. An unknown `activeMenu` or `home` is cleared, and home falls back to `defaultHome`                 |
| A super role opens a page missing from the dynamic index | Access is denied. The super role only bypasses role checks                                                                                |
| `initMenus` fails to load                                | The previous menus, index and home are kept and the error is thrown to the caller                                                         |
| `menuNodeCallback` in static mode                        | Called with the route ID for each category's layout route and every visited route with `staticData`                                       |
| `menuNodeCallback` in dynamic mode                       | Called with the **backend ID** of each normalized backend node. It is not called for the layout route, so top-level nodes cannot be added |
| `query` has empty or duplicate keys                      | Empty keys are ignored and the last duplicate wins                                                                                        |

## Troubleshooting

- **A page opens but has no menu entry.** Look it up with `getQuickReferenceMenuByPath('/orders/$id')`. If you find it, check whether the page or its ancestors are hidden, then verify the [layout category](./getting-started.md#add-another-layout). If it is missing, check each level's `staticData` in static mode or compare the backend path with the frontend route template in dynamic mode.
- **A dynamic detail page redirects to `/403`.** Make sure the guard runs after `await initMenus(userInfo)`. Check whether the response includes the detail node, its ancestors pass role checks and the guard uses the route template `/orders/$id`. See [permissions and paths](./api.md#permissions-and-paths).
- **A menu click leaves path parameters empty.** `routerPushByKey` does not fill in `$id`. In the list page, call TanStack Router's `navigate({ to: '/orders/$id', params: { id: '42' } })` to open a specific record.
