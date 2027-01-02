# Layouts API

[English](./api.md) | 简体中文 · [Layouts](../README_zh.md)

[布局组件](#adminlayout) · [启动配置](#启动配置) · [路由元数据](#路由元数据) · [useAdminState](#useadminstate) · [useAdminTab](#useadmintab) · [菜单](#菜单) · [角标](#菜单角标) · [权限](#权限与路径) · [动态路由](#动态路由) · [useRoute](#useroute) · [布局基础组件](../materials/README_zh.md)

本页的 API 均从 `@shell/layouts` 导入。`Router`、`Api`、`Menu`、`App`、`Theme` 和 `StorageType` 是全局类型命名空间，无需导入。

## AdminLayout

[自定义布局插槽](./getting-started_zh.md#自定义布局插槽)

`AdminLayoutProps` 由 `categoryKey` 和 `AdminLayoutSlots` 组成，所有属性均可选。须在 TanStack Router 的路由组件中渲染。

| 属性                  | 类型                       | 作用                                                                            |
| --------------------- | -------------------------- | ------------------------------------------------------------------------------- |
| `categoryKey`         | `string`                   | 使用的菜单分类，默认取 `menuCategories` 的第一项                                |
| `content`             | `ReactNode`                | 替换页面内容，默认渲染 `<Outlet />`                                             |
| `footer`              | `ReactNode`                | 页脚。未传时不显示，传入后仍受主题 `footer.visible` 控制                        |
| `headerLeftActions`   | `ReactNode`                | 显示在搜索按钮之前                                                              |
| `headerMiddleActions` | `ReactNode`                | 显示在语言切换和明暗切换之间                                                    |
| `headerRightActions`  | `ReactNode`                | 显示在所有内置按钮之后                                                          |
| `logo`                | `ReactNode`                | 默认 Logo 的图标                                                                |
| `logoTitle`           | `ReactNode`                | 默认 Logo 的标题，侧栏折叠时隐藏                                                |
| `logoTo`              | `Router.RoutePath`         | 默认 Logo 的跳转地址，默认当前分类的首页                                        |
| `logoComponent`       | `AdminLayoutLogoComponent` | 替换整个 Logo，优先于以上三项。可传节点或 `(style: CSSProperties) => ReactNode` |

`logoComponent` 为函数时，`style` 是当前位置要求的宽度或高度，需应用到根元素。三项 Logo 内容都未传时，不保留 Logo 区域。

内置 Logo 的 `AdminLayoutLogoProps` 包含可选属性 `className`、`logo`、`showTitle`（`boolean`）、`style`、`title` 和 `to`。内置 Logo 组件不单独导出。

## 启动配置

[完整接入示例](./getting-started_zh.md#从零接入)

`setupAdminLayouts(options: AdminLayoutsOptions): void` 在首次渲染前调用。未调用时，依赖配置的 API 会抛错。

| 选项                  | 必填     | 类型与作用                                                                                                                                     |
| --------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultHome`         | 是       | `Router.RoutePath`。静态模式的首页，也是动态首页缺失时的后备                                                                                   |
| `defaultIcon`         | 是       | `string`，菜单没有图标时使用的 Iconify 图标                                                                                                    |
| `menuCategories`      | 是       | `Record<string, AdminLayoutMenuCategory>`，为每套布局指定[菜单来源和分类首页](./getting-started_zh.md#菜单分类)。单后台保留默认的 `admin` 即可 |
| `routeMode`           | 是       | `'static' \| 'dynamic'`                                                                                                                        |
| `routeTree`           | 是       | `AnyRoute`，TanStack Router 生成的路由树                                                                                                       |
| `storage`             | 是       | `AdminLayoutsStorage`，同步的 `get(key)`、`set(key, value)` 和 `remove(key)`，`get` 无值时返回 `null`                                          |
| `loadDynamicRoutes`   | 动态模式 | `() => Promise<AdminLayoutsDynamicRoutes>`。缺失时 `initMenus` 抛错                                                                            |
| `menuNodeCallback`    | 否       | `MenuNodeCallback`，即 `(routeId: Router.RouteId) => MenuNodeConfig[]`                                                                         |
| `extras`              | 否       | `Partial<Record<Router.Extra, ComponentType<any>>>`，组件接收 `GeneratedMenu` 的字段作为 props                                                 |
| `permissionSuperRole` | 否       | `string`，匹配 `userInfo.roles` 时跳过本模块的[菜单与路由角色检查](./menus_zh.md#超级角色)。省略时没有特权角色                                 |

- `AdminLayoutsDynamicRoutes` 含 `routes: Api.Route.BackendRoute[]` 和可选的 `home`。
- `MenuNodeConfig` 的字段均可选，包含 `id`、`path`、`children` 和全部[路由元数据](#路由元数据)。除分割线外必须提供 `path`，否则节点会被忽略。外链节点同样需要 `path` 作为唯一标识。
- 扩展组件收不到 `key`（React 保留属性），请使用 `path`。有子菜单时，`children` 是菜单数据，不能直接渲染。

`storage` 中各个键的类型已合并到全局 `StorageType.Local`。

| 键                                 | 内容                                                           |
| ---------------------------------- | -------------------------------------------------------------- |
| `globalTabs`                       | `App.Global.Tab[]`，上次打开的标签页                           |
| `mixSiderFixed`                    | `'Y' \| 'N'`，混合菜单的子菜单是否固定                         |
| `backupThemeSettingBeforeIsMobile` | 进入移动端前的 `{ layout, siderCollapse }`，恢复桌面宽度后删除 |

## 路由元数据

静态路由的 `staticData` 类型为 `Router.Meta`，字段均可选。完整声明见 [router.d.ts](../../types/app/router.d.ts)。

| 字段               | 类型                               | 作用                                              |
| ------------------ | ---------------------------------- | ------------------------------------------------- |
| `title`、`i18nKey` | `string`、`I18n.I18nKey`           | 菜单、标签页和面包屑标题，`i18nKey` 优先          |
| `permissions`      | `string[]`                         | 允许访问的角色，满足一个即可。空值不限制          |
| `keepAlive`        | `boolean`                          | 切换标签页后保留页面实例                          |
| `href`             | `string`                           | 点击菜单时在新标签页打开                          |
| `query`            | `{ key: string; value: string }[]` | 点击菜单时携带的查询参数                          |
| `url`              | `string`                           | iframe 地址。布局只保存该值，由页面自行读取和渲染 |
| `menu.icon`        | `string`                           | Iconify 图标                                      |
| `menu.localIcon`   | `string`                           | 本地 SVG 图标名，优先于 `icon`                    |
| `menu.order`       | `number`                           | 同级排序，越小越靠前，默认 `0`                    |
| `menu.hide`        | `boolean`                          | 不显示在菜单中，仍可访问                          |
| `menu.activeMenu`  | `Router.RoutePath`                 | 隐藏页面要高亮的菜单                              |
| `menu.type`        | `'item' \| 'group' \| 'divider'`   | 渲染形式，默认 `item`                             |
| `menu.badge`       | `Router.MenuBadge`                 | [菜单角标](#菜单角标)                             |
| `menu.extra`       | `Router.Extra`                     | `extras` 中注册的组件名，未注册时不渲染           |
| `tab.multi`        | `boolean`                          | 按完整 URL 打开多个标签页，默认同一路由共用一个   |
| `tab.fixedIndex`   | `number`                           | 打开后固定的位置。**不会自动打开该页面**          |

`requiresAuth` 和 `menu.meta` 只有类型声明，本模块不读取。

## useAdminState

无参数，所有调用方共享状态。

| 状态                 | 类型      | 含义                                                      |
| -------------------- | --------- | --------------------------------------------------------- |
| `isMobile`           | `boolean` | 视口宽度小于 576px                                        |
| `siderCollapse`      | `boolean` | 侧栏是否折叠，初始为 `false`                              |
| `fullContent`        | `boolean` | 内容是否铺满，隐藏页头、侧栏和页脚，保留标签栏            |
| `themeDrawerVisible` | `boolean` | 主题抽屉是否打开                                          |
| `mixSiderFixed`      | `boolean` | 混合菜单的子菜单是否固定                                  |
| `contentXScrollable` | `boolean` | 为 `true` 时给内容区添加 `overflow-x-hidden`              |
| `reloadFlag`         | `boolean` | `reloadPage` 执行期间为 `false`                           |
| `verticalMenuWidth`  | `number`  | 当前纵向菜单的宽度，单位 px                               |
| `adminState`         | `object`  | 包含以上除 `isMobile` 和 `verticalMenuWidth` 外的原始状态 |

| 操作                                               | 作用                                                                                   |
| -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `reloadPage(duration = 300)`                       | 卸载并重新挂载当前页，返回 `Promise<void>`。`duration` 为毫秒，关闭页面动画时固定为 40 |
| `toggleSiderCollapse()`、`setSiderCollapse(value)` | 切换或设置侧栏折叠                                                                     |
| `toggleFullContent()`                              | 切换内容铺满                                                                           |
| `openThemeDrawer()`、`closeThemeDrawer()`          | 打开或关闭主题抽屉                                                                     |
| `toggleMixSiderFixed()`、`setMixSiderFixed(value)` | 切换或设置子菜单固定                                                                   |
| `setContentXScrollable(value)`                     | 设置 `contentXScrollable`                                                              |
| `setAdminState(patch)`                             | 合并部分原始状态，也接受 `prev => patch`                                               |

## useAdminTab

[多开、关闭与页面缓存示例](./tabs-and-cache_zh.md)

无参数，须在 Router 内使用。

| 状态          | 类型                     | 含义                                            |
| ------------- | ------------------------ | ----------------------------------------------- |
| `tabs`        | `App.Global.Tab[]`       | 按首页、固定标签、普通标签排列的完整列表        |
| `activeTabId` | `string`                 | 当前标签页 ID                                   |
| `homeTab`     | `App.Global.Tab \| null` | 首页标签，当前分类中没有可访问的首页时为 `null` |
| `route`       | `useRoute()` 的返回值    | 当前路由                                        |

`App.Global.Tab` 包含 `id`、`fullPath`、`routePath`、`label`、`oldLabel`、`i18nKey`、`icon`、`localIcon`、`fixedIndex`、`keepAlive` 和 `isCustomLabel`（是否被 `setTabLabel` 改过标题）。普通标签的 `id` 是路由模板，如 `/orders/$id`。`tab.multi` 为真时是带参数值和查询参数的完整路径，如 `/orders/1?from=list`。

| 操作                                            | 返回值                | 作用                                                                 |
| ----------------------------------------------- | --------------------- | -------------------------------------------------------------------- |
| `removeTab(tabId)`                              | `Promise<void>`       | 关闭标签。关闭当前标签时依次跳到右侧、左侧或首页                     |
| `removeActiveTab()`                             | `Promise<void>`       | 关闭当前标签                                                         |
| `clearTabs(excludes = [])`                      | `Promise<void>`       | 关闭其余标签，保留首页、固定标签和 `excludes: string[]` 中的 ID      |
| `clearLeftTabs(tabId)`、`clearRightTabs(tabId)` | `Promise<void>`       | 关闭一侧的标签，保留首页和固定标签                                   |
| `fixTab(tabId)`、`unfixTab(tabId)`              | `void`                | 固定或取消固定                                                       |
| `setTabLabel(label, tabId?)`                    | `void`                | 修改标题，默认为当前标签。传入翻译 key 时会翻译                      |
| `resetTabLabel(tabId?)`                         | `void`                | 恢复路由的默认标题，默认为当前标签                                   |
| `switchRouteByTab(tab)`                         | `Promise<void>`       | 跳转到 `tab.fullPath`                                                |
| `addTab(fullPath, routePath, active = true)`    | `void`                | 新增或更新标签，不跳转。`routePath` 是路由模板，不在菜单索引中时忽略 |
| `setActiveTabId(tabId)`                         | `void`                | 只改变高亮，不跳转                                                   |
| `isTabRetain(tabId)`                            | `boolean`             | 首页、固定标签或没有首页时仅剩的一个标签返回 `true`                  |
| `getTabIdByRoute(pathname, multi, fullPath)`    | `string`              | `multi` 为真时返回 `fullPath`，否则返回 `pathname`                   |
| `cacheTabs()`                                   | `void`                | 立即写入 `globalTabs`，与同名的具名导出相同，后者可在组件外使用      |
| `initTabStore()`、`initHomeTab(homeRoute)`      | `void`、`Tab \| null` | 由内置标签栏调用，业务代码一般不需要                                 |

打开新标签页直接用 TanStack Router 的 `navigate()`，标签栏会自动添加。

## 菜单

[静态菜单、权限与扩展示例](./menus_zh.md)

### useMenus

`useMenus()` 管理所有分类的原始菜单和路径索引。

| 字段                   | 类型                                                      | 含义                                                         |
| ---------------------- | --------------------------------------------------------- | ------------------------------------------------------------ |
| `initMenus(userInfo?)` | `(userInfo?: Api.Auth.UserInfo \| null) => Promise<void>` | 按角色生成菜单。动态模式每次都会调用加载器，失败时抛出原错误 |
| `clearMenus()`         | `() => void`                                              | 清空菜单，首页恢复为 `defaultHome`                           |
| `getHomeRoute()`       | `() => Router.RoutePath`                                  | 读取最新首页，适合在 `await initMenus()` 之后使用            |
| `home`                 | `Router.RoutePath`                                        | 渲染时的首页，首次 `initMenus` 前为空字符串                  |
| `menus`                | `GeneratedMenus`                                          | 分类标识到 `GeneratedMenu[]` 的 Map，不含隐藏项              |
| `quickReferenceMenus`  | `Menu.QuickReferenceMenus`                                | 分类标识到路径索引的 Map，包含有权限的隐藏项                 |

### useAdminMenus

`useAdminMenus(categoryKey?: string)` 读取单个分类，默认使用最近的 `AdminLayout` 的分类，须在 Router 内使用。

| 字段                                                                          | 含义                                                                                    |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `menus`、`firstLevelMenus`、`secondLevelMenus`、`childLevelMenus`             | `Menu.CommonMenu[]`，依次为完整菜单、不含子级的一级、当前一级下的二级、当前二级下的三级 |
| `home`、`route`                                                               | 当前分类的首页和当前路由                                                                |
| `quickReferenceMenus`                                                         | 当前分类的路径索引，分类不存在时为 `undefined`                                          |
| `currentMenu`                                                                 | 当前路由的 `Menu.QuickReferenceMenu \| undefined`                                       |
| `activeMenu`                                                                  | 当前路由声明的 `menu.activeMenu`                                                        |
| `selectedKey`、`openKeys`                                                     | `string[]`，选中项和需要展开的祖先                                                      |
| `activeFirstLevelMenuKey`、`activeSecondLevelMenuKey`                         | 当前一级和二级菜单，未手动选择时跟随路由                                                |
| `isActiveFirstLevelMenuHasChildren`、`isActiveSecondLevelMenuHasChildren`     | 当前一级或二级菜单是否有子菜单                                                          |
| `drawerVisible`、`setDrawerVisible(visible)`                                  | 混合菜单的子菜单抽屉                                                                    |
| `changeActiveFirstLevelMenuKey(key?)`、`changeActiveSecondLevelMenuKey(key?)` | 临时切换当前菜单，不跳转。省略 `key` 时重新跟随路由                                     |
| `routerPushByKey(key)`                                                        | 按菜单路径跳转，处理 `href` 和 `query`。未知路径忽略，不填充 `$id` 等路径参数           |
| `getFirstPageKey(firstLevelKey)`                                              | 返回一级菜单下第一个页面的 `key`，跳过分割线和外链，没有时为 `undefined`                |
| `getMenuInfoByPath(path)`                                                     | 在当前分类中按路由模板查找，返回 `Menu.QuickReferenceMenu \| undefined`                 |

`GeneratedMenu` 包含 `key`、`path`、`title`、`i18nKey`、`icon`、`localIcon`、`order`、`type`、`badge`、`extra`、`href`、`url` 和 `children`。`Menu.CommonMenu` 是已转换为 React 节点的版本，含 `key`、`label`、`icon`、`extra`、`title`、`i18nKey`、`order`、`type` 和 `children`。`Menu.QuickReferenceMenu` 含路由元数据，以及 `id`、`path`、`key`、`depth`（从 0 开始）和 `parentKeys`。

`GenerateMenuOptions`（`backendRoutes`、`home`、`userInfo`）和 `GenerateMenuResult`（`allMenus`、`home`、`quickReferenceMenus`）是菜单生成器的输入和输出类型。生成器本身不导出，请调用 `initMenus`。

## 菜单角标

**`key` 没有默认值。** 在路由的 `staticData.menu.badge.valueKey` 中自定义一个名称，例如 `'orders.pending'`，再调用 `setMenuBadgeValue('orders.pending', 12)`。框架不会从路由 ID 或路径推导这个名称。仅调用函数不会给菜单添加角标。

固定数字只需 `menu: { badge: { value: 3 } }`，红点只需 `menu: { badge: { type: 'dot', variant: 'error' } }`。两者都可以省略 `valueKey`。详见[在侧栏显示和更新角标](./menus_zh.md#更新角标)。

前三个函数可在组件外调用，均返回 `void`。`useAdminMenuBadges()` 是 React Hook。

| API                             | 作用                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| `setMenuBadgeValue(key, value)` | 更新一个值，`key` 对应 `badge.valueKey`，`value` 为 `number \| string \| null \| undefined` |
| `setMenuBadgeValues(values)`    | 合并 `MenuBadgeValues`，即 `Record<string, Router.MenuBadgeValue \| undefined>`             |
| `clearMenuBadgeValues(keys?)`   | 删除指定的 `keys: string[]`，省略时全部删除                                                 |
| `useAdminMenuBadges()`          | 返回响应式的 `badgeValues` 和以上三个函数                                                   |

| `Router.MenuBadge` 字段 | 默认值    | 含义                                                                              |
| ----------------------- | --------- | --------------------------------------------------------------------------------- |
| `type`                  | `normal`  | `dot` 始终显示圆点，忽略数值                                                      |
| `value`                 | 无        | 静态值，没有动态值时使用                                                          |
| `valueKey`              | 无        | 业务自定义的非空字符串，传给 `setMenuBadgeValue` 的第一个参数。省略时只读 `value` |
| `showZero`              | `false`   | 值为 `0` 时是否显示                                                               |
| `variant`               | `default` | `default`、`primary`、`info`、`success`、`warning`、`error`                       |

将动态值显式设为 `null`、`undefined` 或空字符串会隐藏 `normal` 角标。要恢复静态 `value`，调用 `clearMenuBadgeValues([key])`。

## 权限与路径

下表的 `userInfo` 类型为 `Api.Auth.UserInfo | null | undefined`，只读取 `roles`。[超级角色](./menus_zh.md#超级角色)也需要通过动态模式的路径检查。

| 函数                                            | 返回值                            | 作用                                                                      |
| ----------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------- |
| `hasAnyRoutePermission(permissions, userInfo?)` | `boolean`                         | 用户是否拥有任一角色。`permissions` 为空时返回 `true`                     |
| `hasRoutePermission(routeMeta, userInfo?)`      | `boolean`                         | 检查一个 `Router.Meta \| undefined` 的 `permissions`                      |
| `hasMatchedRoutePermission(matches, userInfo?)` | `boolean`                         | 检查匹配链路，每一级都必须通过。用于静态模式的守卫                        |
| `hasAuthorizedRoutePath(path, userInfo?)`       | `boolean`                         | 动态模式下检查路径是否在后端菜单中且角色匹配。**静态模式始终返回 `true`** |
| `getQuickReferenceMenuByPath(path)`             | `Menu.QuickReferenceMenu \| null` | 在所有分类中查找菜单，不触发重新渲染                                      |
| `normalizePath(path)`                           | `string`                          | 去掉末尾一个 `/`，根路径 `/` 除外                                         |

`path` 使用路由模板。例如，访问 `/orders/1` 时传入 `/orders/$id`。守卫中可取 `matches.at(-1)?.fullPath`。

## 动态路由

[后端菜单接入示例](./menus_zh.md#使用后端菜单)

| 函数                                               | 返回值                                                                    | 作用                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `createAdminDynamicRouteLoader(options)`           | `() => Promise<AdminLayoutsDynamicRoutes>`                                | 创建 `loadDynamicRoutes`。不缓存结果，由 `loadBackendRoutes` 决定 |
| `createBackendRouteNormalizer(routeTree)`          | `(response: Api.Route.BackendRouteResponse) => AdminLayoutsDynamicRoutes` | 创建可复用的转换函数，只遍历一次路由树                            |
| `normalizeBackendRouteResponse(response, options)` | `AdminLayoutsDynamicRoutes`                                               | 转换一次响应                                                      |
| `collectAvailableRoutePaths(routeTree)`            | `Set<string>`                                                             | 收集前端存在的全部路由模板                                        |

`CreateAdminDynamicRouteLoaderOptions` 必填 `routeTree` 和 `loadBackendRoutes: () => Promise<Api.Route.BackendRouteResponse>`。`NormalizeBackendRouteResponseOptions` 必填 `routeTree`。

响应格式为 `{ home?: string | null, routes: BackendRoutePayload[] }`，完整声明见 [route.d.ts](../../types/api/route.d.ts)。

| `BackendRoutePayload` 字段 | 说明                                                        |
| -------------------------- | ----------------------------------------------------------- |
| `path`                     | 必填，完整路径。`:id` 会转换为 `$id`                        |
| `children`                 | 子路由。**须由接口返回嵌套结构**，`parentId` 不用于组装树   |
| `handle` 或 `meta`         | 元数据，两者都有时只用 `handle`                             |
| `layout`                   | 顶层节点所属的分类标识，默认第一个分类                      |
| `id`、`name`               | `id` 缺失时依次使用 `name` 和 `path`。`name` 也是标题的后备 |
| `redirect`                 | 忽略                                                        |

| `handle` / `meta` 字段                                               | 对应的路由元数据              |
| -------------------------------------------------------------------- | ----------------------------- |
| `title`、`i18nKey`、`href`、`url`、`query`、`keepAlive`              | 同名字段                      |
| `roles`                                                              | `permissions`                 |
| `icon`、`localIcon`、`order`、`type`、`badge`、`extra`、`activeMenu` | `menu` 下的同名字段           |
| `hideInMenu`                                                         | `menu.hide`                   |
| `multiTab`、`fixedIndexInTab`                                        | `tab.multi`、`tab.fixedIndex` |
| `constant`                                                           | 忽略                          |

## useRoute

返回匹配链路中最深一级的路由，在任意层级的组件中结果相同。

| 字段         | 含义                                     | `/orders/1?from=list` 的值 |
| ------------ | ---------------------------------------- | -------------------------- |
| `originPath` | 路由模板，用于查找菜单                   | `/orders/$id`              |
| `pathname`   | 实际路径                                 | `/orders/1`                |
| `fullPath`   | 实际路径加查询参数                       | `/orders/1?from=list`      |
| `searchStr`  | 查询字符串，含 `?`，没有时为空字符串     | `?from=list`               |
| `search`     | 解析后的查询参数                         | `{ from: 'list' }`         |
| `params`     | 路径参数                                 | `{ id: '1' }`              |
| `routeId`    | TanStack Router 的路由 ID                | `/(admin)/orders/$id`      |
| `staticData` | 路由元数据，动态模式下也来自前端路由文件 | `{ title: '订单详情', … }` |
