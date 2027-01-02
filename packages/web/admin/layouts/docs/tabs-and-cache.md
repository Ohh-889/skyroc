# Tabs and page caching

English | [简体中文](./tabs-and-cache_zh.md) · [Layouts](../README.md)

To keep separate drafts for two orders, enable both `tab.multi` and `keepAlive` in the detail route's `staticData`. To restore the list of open tabs after a browser reload, enable `tab.cache` in the theme. This setting does not save form contents.

## Keep separate drafts in detail tabs

```ts
// src/pages/(admin)/orders/$id.tsx
const staticData = {
  keepAlive: true,
  menu: { activeMenu: '/orders', hide: true },
  permissions: ['R_ADMIN'],
  tab: { multi: true },
  title: 'Order details'
} satisfies Router.Meta;
```

Pass `staticData` in the options for the detail route's `createFileRoute`. Use TanStack Router's `navigate()` to open `/orders/1`, type a draft, then open `/orders/2`. Switch back to the first tab to check that its draft is still there. Close that tab and reopen the order to mount a fresh page.

## Control tabs and badges from a page

The example reloads the current page, renames or closes its tab, and updates the orders menu badge. To show the badge, set `menu.badge.valueKey` on the list route to `orders.pending`.

```tsx
import { setMenuBadgeValue, useAdminState, useAdminTab } from '@shell/layouts';
import { Button, Space } from 'antd';

export const OrderActions = () => {
  const { isMobile, reloadPage } = useAdminState();
  const { removeActiveTab, setTabLabel } = useAdminTab();

  function handleRename() {
    setTabLabel('Order #1024');
  }

  function handleUpdateBadge() {
    setMenuBadgeValue('orders.pending', 12);
  }

  return (
    <Space orientation={isMobile ? 'vertical' : 'horizontal'}>
      <Button onClick={() => reloadPage()}>Reload page</Button>
      <Button onClick={handleRename}>Rename tab</Button>
      <Button onClick={handleUpdateBadge}>Update badge</Button>
      <Button onClick={removeActiveTab}>Close tab</Button>
    </Space>
  );
};
```

See [useAdminTab](./api.md#useadmintab), [useAdminState](./api.md#useadminstate) and [menu badges](./api.md#menu-badges) for all methods and parameters.

## Tab IDs and cache keys

[AdminTab](../modules/admin-tab/AdminTab.tsx) initializes the tab list on mount, then watches `route.fullPath`. On each address change, `addTab` looks up the route template in the current category's menu index. A hidden detail page can still open a tab if it appears in that index. Calling `addTab` directly only updates tab state. Use the router for navigation.

Consider `/orders/1?from=list`. The tab ID determines which tab to reuse, the cache key identifies the page to keep, and the React `key` on the content determines when it remounts.

| Configuration         | Tab ID and cache key  | React `key` on the content | When parameters change                                                                       |
| --------------------- | --------------------- | -------------------------- | -------------------------------------------------------------------------------------------- |
| Single tab by default | `/orders/$id`         | `/orders/1`                | Search changes reuse the instance. Path parameter changes remount the page in the same tab   |
| `tab.multi: true`     | `/orders/1?from=list` | `/orders/1?from=list`      | Each distinct path or search opens a separate tab with its own state when caching is enabled |

**Keep frontend and backend settings in sync for dynamic menus.** The tab ID uses `tab.multi` from the menu index, mapped from the backend's `handle.multiTab`. The page cache key uses `staticData.tab.multi` from the frontend route. If the backend opens a tab per full path while the frontend caches by `/orders/$id`, the keys will differ and the draft will be lost when you leave. Return `handle.keepAlive: true` as well so the tab stays in the cache list after you switch away.

## Page lifecycle

1. **Open a page.** [AdminContent](../modules/AdminContent.tsx) collects the IDs of all tabs with `keepAlive` enabled. If the current route declares `keepAlive`, it also includes the active cache key while the tab bar catches up.
2. **Switch tabs.** Ordinary pages unmount. A cached page is hidden with `display: none`. It keeps a snapshot of the router state from its last active render so `Outlet` and router hooks still see that page's path and parameters.
3. **Close a tab.** Its page leaves the cache. Closing the active tab navigates to the right neighbor, then the left, then home if neither is available. Closing a background tab does not navigate.
4. **Reload the active page.** `reloadPage()` briefly removes and remounts only the current page, preserving the other cached pages.
5. **Reload the browser.** [AdminTabEffect](../state/AdminTabEffect.tsx) calls `cacheTabs()` on `beforeunload` to save `globalTabs`. On mount, the tab bar rebuilds home for the current category. If `tab.cache` is on, it restores other tabs whose routes are still in the menu index. All page instances start fresh.

## Tab behavior

| Case                                          | Result                                                                                                                                                          |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Parameters change on the same route           | The existing tab's address is updated. Set `tab.multi` to open separate tabs                                                                                    |
| The browser reloads                           | Tabs are written before the page closes and restored if the theme's `tab.cache` is on. Pages the user can no longer access are removed                          |
| A manually pinned tab is visited again        | The user's pinned state is kept, regardless of `tab.fixedIndex` on the route                                                                                    |
| A renamed tab is visited again                | The title is kept while the address is the same and returns to the route title when it changes                                                                  |
| `resetTabLabel` is called                     | The tab immediately shows the translation for the route's `i18nKey`. If the route has no key, it shows `title`                                                  |
| Closing, pinning or renaming home             | The home tab stays unchanged, though closing may navigate to a neighbor. Check `isTabRetain(tabId)` first                                                       |
| Several close or pin actions run in one event | Each uses the list from the same render, so the last one overwrites the others. Use `clearTabs(excludes)` to close in bulk                                      |
| The current category has no accessible home   | The home tab is omitted and other tabs work as usual. One tab always stays open, and neither `removeTab` nor `clearTabs` closes the last one                    |
| The account changes                           | Old tabs are not restored if the host removes `globalTabs` from `storage` before rendering the layout. The sign-in flow in generated projects already does this |
| Middle-clicking a tab                         | Enable `tab.closeTabByMiddleClick`. Home, pinned tabs and the last tab when there is no home are protected                                                      |

## Troubleshooting

- **Drafts disappear when switching pages.** Check the theme's `tab.visible`. Hiding the tab bar stops it tracking new pages, so their tabs cannot keep them cached after you leave. Check the menu index, `keepAlive` and the multi-tab settings next.
- **Timers and requests keep running in the background.** Hiding a page does not trigger unmount cleanup. Pause work that should only run while the page is active.
- **Reloading still shows stale data.** `reloadPage()` does not clear the TanStack Query cache. Refresh the relevant query in your app when you need new data.

## Source and tests

[shared.tsx](../state/tabs/shared.tsx) calculates IDs and merges revisited tabs. [use-admin-tab.ts](../state/tabs/use-admin-tab.ts) manages opening, closing, pinning and restoration. [dynamic-routes.ts](../features/menus/dynamic-routes.ts) maps backend fields.

Under `packages/web/admin/__tests__/layouts/` in the Skyroc repository, `state/admin-tabs.test.ts` covers tab state, `state/admin-tab.test.tsx` covers interactions, and `admin-content.test.tsx` covers draft isolation, route snapshots and reloads. See [development](./development.md) for the commands.
