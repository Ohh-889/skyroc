# Layouts

[English](./README.md) | 简体中文 · [API](#api)

Admin Shell 的后台布局。它根据路由生成菜单，并提供标签页、页面缓存、面包屑、菜单搜索、主题抽屉和六种布局模式。

宿主应用负责登录、路由守卫、菜单接口、存储前缀，以及 Logo、页脚、头像等业务内容。布局尺寸和显示开关保存在 [`@shell/theme`](../theme/README_zh.md)。

## 使用

统一从 `@shell/layouts` 导入。仓库内它指向 `packages/web/admin/layouts`，`create-skyroc` 生成的独立项目指向 `src/framework/layouts`。

生成的 Admin 项目已经接好以下内容，新增页面时无需改动：

| 已预置                                       | 位置                                              |
| -------------------------------------------- | ------------------------------------------------- |
| 启动配置                                     | `src/bootstrap.tsx`                               |
| 布局、页脚、通知铃铛、头像和 Logo            | `src/pages/(admin)/layout.tsx`                    |
| 登录后生成菜单，退出时清空菜单               | `src/features/auth/use-auth.ts`                   |
| 登录和权限守卫                               | `src/features/router/guard.ts`                    |
| 菜单分类、扩展节点、扩展组件和动态菜单加载器 | `src/features/menus/`，扩展节点和扩展组件默认为空 |
| 路由、分类和扩展组件的类型注册               | `src/types/router.d.ts`                           |

默认使用静态菜单（`VITE_AUTH_ROUTE_MODE=static`）。改用[动态菜单](#使用后端菜单)时需对接自己的接口，[多套布局](#增加一套布局)需自行添加。

### 新增菜单页面

静态模式下，在页面路由的 `staticData` 里声明菜单，保存后自动出现在侧栏。**没有 `staticData` 的路由会连同子路由一起被跳过。**

```tsx
// src/pages/(admin)/orders/index.tsx
import { createFileRoute } from '@tanstack/react-router';

const Orders = () => {
  return <div>订单列表</div>;
};

export const Route = createFileRoute('/(admin)/orders/')({
  component: Orders,
  staticData: {
    keepAlive: true,
    menu: {
      badge: { valueKey: 'orders.pending', variant: 'error' },
      icon: 'mdi:cart-outline',
      order: 2
    },
    permissions: ['R_ADMIN'],
    title: '订单'
  }
});
```

详情页通常不进菜单，但要高亮所属菜单，并允许同时打开多条。将下面的配置用于 `/(admin)/orders/$id`：

```ts
const staticData = {
  menu: { activeMenu: '/orders', hide: true },
  tab: { multi: true },
  title: '订单详情'
} satisfies Router.Meta;
```

路由 ID 和路径类型由开发服务器根据页面文件生成。新建页面后先运行 `pnpm dev`，再做类型检查。全部字段见[路由元数据](#路由元数据)。

### 选择 Hook

| 需求                                           | 使用                                 |
| ---------------------------------------------- | ------------------------------------ |
| 判断移动端、刷新当前页、折叠侧栏、打开主题抽屉 | `useAdminState()`                    |
| 关闭、固定、重命名标签页                       | `useAdminTab()`                      |
| 更新菜单角标                                   | 组件外也可用的 `setMenuBadgeValue()` |
| 读取当前路由的路径、参数和元数据               | `useRoute()`                         |
| 读取当前布局的菜单、选中项，按菜单跳转         | `useAdminMenus()`                    |
| 登录后生成菜单、退出时清空、获取首页           | `useMenus()`，通常只在认证模块使用   |

`useMenus()` 管理所有分类的原始菜单。`useAdminMenus()` 在此基础上取出当前分类，并计算选中状态和可渲染的菜单项。业务页面一般用后者。

### 在页面操作标签页和角标

```tsx
import { setMenuBadgeValue, useAdminState, useAdminTab } from '@shell/layouts';
import { Button, Space } from 'antd';

export const OrderActions = () => {
  const { isMobile, reloadPage } = useAdminState();
  const { removeActiveTab, setTabLabel } = useAdminTab();

  function handleRename() {
    setTabLabel('订单 #1024');
  }

  function handleUpdateBadge() {
    setMenuBadgeValue('orders.pending', 12);
  }

  return (
    <Space orientation={isMobile ? 'vertical' : 'horizontal'}>
      <Button onClick={() => reloadPage()}>刷新页面</Button>
      <Button onClick={handleRename}>重命名标签</Button>
      <Button onClick={handleUpdateBadge}>更新角标</Button>
      <Button onClick={removeActiveTab}>关闭标签</Button>
    </Space>
  );
};
```

### 使用后端菜单

将 `VITE_AUTH_ROUTE_MODE` 设为 `dynamic`，并在加载器中返回 `Api.Route.BackendRouteResponse`。页面文件仍须存在于前端，后端只决定哪些页面可见、可访问。

```ts
// src/features/menus/dynamic-routes.ts
import { createAdminDynamicRouteLoader } from '@shell/layouts';

import { routeTree } from '@/features/router/routeTree.gen';

export const loadAdminDynamicRoutes = createAdminDynamicRouteLoader({
  routeTree,
  async loadBackendRoutes() {
    // 替换为接口请求，并在这里转换字段名
    return {
      home: '/home',
      routes: [{ handle: { icon: 'mdi:home', order: 1, title: '首页' }, id: 1, path: '/home' }]
    };
  }
});
```

动态菜单同时是访问白名单。首页、详情页等隐藏页面也要返回，并设置 `hideInMenu: true`（首页通常不隐藏），否则守卫会跳到 `/403`。

### 追加分割线和扩展组件

`menuNodeCallback` 为指定路由追加子节点，`extras` 注册菜单标题旁的自定义组件。普通数字和圆点直接使用 `menu.badge`。

```ts
// src/features/menus/menu-config.ts
import type { MenuNodeCallback } from '@shell/layouts';

export const menuNodeCallback: MenuNodeCallback = routeId => {
  if (routeId !== '/(admin)') return [];

  return [{ id: 'main-divider', menu: { order: 10, type: 'divider' } }];
};
```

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

在 `src/features/menus/extras.ts` 中写入 `menuExtras = { Beta: BetaExtra }`，路由设置 `menu: { extra: 'Beta' }` 即可。

### 增加一套布局

在 `src/features/menus/menu-category.ts` 添加分类，再创建对应的根级布局路由，并传入 `categoryKey`。

```ts
import type { AdminLayoutMenuCategory } from '@shell/layouts';

export const menuCategories = {
  admin: { key: 'admin', layout: '/(admin)' },
  portal: { home: '/dashboard', key: 'portal', layout: '/(portal)' }
} as const satisfies Record<string, AdminLayoutMenuCategory>;
```

```tsx
import { AdminLayout } from '@shell/layouts';

export const PortalLayout = () => {
  return (
    <AdminLayout
      categoryKey="portal"
      logoTitle="Portal"
    />
  );
};
```

- 对象的键必须与 `key` 相同，否则静态模式生成菜单时会抛错。
- `layout` 必须是根路由的直接子路由，匹配不到时菜单为空且没有提示。
- `home` 是该分类的首页，用于首页标签、面包屑和 Logo。省略或当前用户无权访问时使用全局首页。示例中的 `/dashboard` 须是 `/(portal)` 下的页面。
- `home` 不影响登录后的跳转和守卫，它们仍由宿主决定，通常使用 `useMenus().home`。
- 各分类共用一份标签页数据。切换布局时只恢复 `globalTabs` 中属于新分类的标签，不会分别记住每套布局打开的标签。

### 从零接入

自建入口时，先调用 `setupTheme()` 和 `setupAdminLayouts()`，再渲染应用：

```ts
import { setupAdminLayouts } from '@shell/layouts';
import { createStorage } from '@skyroc/utils/web';

import { routeTree } from '@/features/router/routeTree.gen';

setupAdminLayouts({
  defaultHome: '/home',
  defaultIcon: 'mdi:menu',
  menuCategories: { admin: { key: 'admin', layout: '/(admin)' } },
  permissionSuperRole: 'R_SUPER',
  routeMode: 'static',
  routeTree,
  storage: createStorage<StorageType.Local>('local', 'MY_APP_')
});
```

此外还需要：

1. 用 `@skyroc/core-state` 的 `JotaiProvider` 包住应用。组件外的 API 写入它使用的全局 store，换成其他 Provider 会导致状态不同步。
2. 按[主题文档](../theme/README_zh.md)挂载 `AntdProvider`，并初始化 i18n。
3. 创建 router 时使用 `@skyroc/utils` 的 `parseQuery` 和 `stringifyQuery`，与标签页地址的序列化方式一致。
4. 在布局路由的 `beforeLoad` 中先获取用户信息，调用 `await initMenus(userInfo)`，再检查权限。
5. 在布局路由的 `component` 中渲染 `AdminLayout`。

权限检查可以这样写，生成项目的 `guardAdminRoute` 已包含相同逻辑：

```ts
import { hasAuthorizedRoutePath, hasMatchedRoutePermission } from '@shell/layouts';
import { redirect } from '@tanstack/react-router';
import type { MakeRouteMatchUnion } from '@tanstack/react-router';

export function assertRouteAccess(matches: MakeRouteMatchUnion[], userInfo: Api.Auth.UserInfo) {
  const isStatic = import.meta.env.VITE_AUTH_ROUTE_MODE === 'static';
  const routePath = matches.at(-1)?.fullPath;
  const allowed = isStatic
    ? hasMatchedRoutePermission(matches, userInfo)
    : Boolean(routePath && hasAuthorizedRoutePath(routePath, userInfo));

  if (!allowed) throw redirect({ to: '/403' });
}
```

## API

[布局组件](#adminlayout) · [启动配置](#启动配置) · [路由元数据](#路由元数据) · [useAdminState](#useadminstate) · [useAdminTab](#useadmintab) · [菜单](#菜单) · [角标](#菜单角标) · [权限](#权限与路径) · [动态路由](#动态路由) · [useRoute](#useroute) · [布局材料](#布局材料)

除[布局材料](#布局材料)外，均从 `@shell/layouts` 导入。`Router`、`Api`、`Menu`、`App`、`Theme` 和 `StorageType` 是全局类型命名空间，无需导入。

### AdminLayout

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

`AdminLayoutLogoProps` 描述内置 Logo 的属性，均可选：`className`、`logo`、`showTitle`（`boolean`）、`style`、`title` 和 `to`。内置 Logo 组件不单独导出。

### 启动配置

`setupAdminLayouts(options: AdminLayoutsOptions): void` 在首次渲染前调用。未调用时，依赖配置的 API 会抛错。

| 选项                  | 必填     | 类型与作用                                                                                            |
| --------------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `defaultHome`         | 是       | `Router.RoutePath`。静态模式的首页，也是动态首页缺失时的后备                                          |
| `defaultIcon`         | 是       | `string`，菜单没有图标时使用的 Iconify 图标                                                           |
| `menuCategories`      | 是       | `Record<string, AdminLayoutMenuCategory>`，每项含 `key`、布局路由 ID `layout` 和可选的首页 `home`     |
| `routeMode`           | 是       | `'static' \| 'dynamic'`                                                                               |
| `routeTree`           | 是       | `AnyRoute`，TanStack Router 生成的路由树                                                              |
| `storage`             | 是       | `AdminLayoutsStorage`，同步的 `get(key)`、`set(key, value)` 和 `remove(key)`，`get` 无值时返回 `null` |
| `loadDynamicRoutes`   | 动态模式 | `() => Promise<AdminLayoutsDynamicRoutes>`。缺失时 `initMenus` 抛错                                   |
| `menuNodeCallback`    | 否       | `MenuNodeCallback`，即 `(routeId: Router.RouteId) => MenuNodeConfig[]`                                |
| `extras`              | 否       | `Partial<Record<Router.Extra, ComponentType<any>>>`，组件接收 `GeneratedMenu` 的字段作为 props        |
| `permissionSuperRole` | 否       | `string`，拥有该角色的用户通过所有角色检查                                                            |

- `AdminLayoutsDynamicRoutes` 含 `routes: Api.Route.BackendRoute[]` 和可选的 `home`。
- `MenuNodeConfig` 的字段均可选，包含 `id`、`path`、`children` 和全部[路由元数据](#路由元数据)。除分割线外必须提供 `path`，否则节点会被忽略。外链节点同样需要 `path` 作为唯一标识。
- 扩展组件收不到 `key`（React 保留属性），请使用 `path`。有子菜单时，`children` 是菜单数据，不能直接渲染。

`storage` 保存以下数据，类型已合并到全局 `StorageType.Local`：

| 键                                 | 内容                                                           |
| ---------------------------------- | -------------------------------------------------------------- |
| `globalTabs`                       | `App.Global.Tab[]`，上次打开的标签页                           |
| `mixSiderFixed`                    | `'Y' \| 'N'`，混合菜单的子菜单是否固定                         |
| `backupThemeSettingBeforeIsMobile` | 进入移动端前的 `{ layout, siderCollapse }`，恢复桌面宽度后删除 |

### 路由元数据

静态路由的 `staticData` 类型为 `Router.Meta`，字段均可选。完整声明见 [router.d.ts](../types/app/router.d.ts)。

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

### useAdminState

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

### useAdminTab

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
| `resetTabLabel(tabId?)`                         | `void`                | 恢复为路由的 `title`，默认为当前标签                                 |
| `switchRouteByTab(tab)`                         | `Promise<void>`       | 跳转到 `tab.fullPath`                                                |
| `addTab(fullPath, routePath, active = true)`    | `void`                | 新增或更新标签，不跳转。`routePath` 是路由模板，不在菜单索引中时忽略 |
| `setActiveTabId(tabId)`                         | `void`                | 只改变高亮，不跳转                                                   |
| `isTabRetain(tabId)`                            | `boolean`             | 是否应保留：首页、固定标签，或没有首页时仅剩的一个标签               |
| `getTabIdByRoute(pathname, multi, fullPath)`    | `string`              | `multi` 为真时返回 `fullPath`，否则返回 `pathname`                   |
| `cacheTabs()`                                   | `void`                | 立即写入 `globalTabs`，与同名的具名导出相同，后者可在组件外使用      |
| `initTabStore()`、`initHomeTab(homeRoute)`      | `void`、`Tab \| null` | 由内置标签栏调用，业务代码一般不需要                                 |

打开新标签页直接用 TanStack Router 的 `navigate()`，标签栏会自动添加。

### 菜单

`useMenus()` 管理所有分类：

| 字段                   | 类型                                                      | 含义                                                         |
| ---------------------- | --------------------------------------------------------- | ------------------------------------------------------------ |
| `initMenus(userInfo?)` | `(userInfo?: Api.Auth.UserInfo \| null) => Promise<void>` | 按角色生成菜单。动态模式每次都会调用加载器，失败时抛出原错误 |
| `clearMenus()`         | `() => void`                                              | 清空菜单，首页恢复为 `defaultHome`                           |
| `getHomeRoute()`       | `() => Router.RoutePath`                                  | 读取最新首页，适合在 `await initMenus()` 之后使用            |
| `home`                 | `Router.RoutePath`                                        | 渲染时的首页，首次 `initMenus` 前为空字符串                  |
| `menus`                | `GeneratedMenus`                                          | 分类标识到 `GeneratedMenu[]` 的 Map，不含隐藏项              |
| `quickReferenceMenus`  | `Menu.QuickReferenceMenus`                                | 分类标识到路径索引的 Map，包含有权限的隐藏项                 |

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

### 菜单角标

路由的 `menu.badge` 声明角标，以下函数更新它的动态值。函数可在组件外调用，均返回 `void`。

| API                             | 作用                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| `setMenuBadgeValue(key, value)` | 更新一个值，`key` 对应 `badge.valueKey`，`value` 为 `number \| string \| null \| undefined` |
| `setMenuBadgeValues(values)`    | 合并 `MenuBadgeValues`，即 `Record<string, Router.MenuBadgeValue \| undefined>`             |
| `clearMenuBadgeValues(keys?)`   | 删除指定的 `keys: string[]`，省略时全部删除                                                 |
| `useAdminMenuBadges()`          | 返回响应式的 `badgeValues` 和以上三个函数                                                   |

| `Router.MenuBadge` 字段 | 默认值    | 含义                                                        |
| ----------------------- | --------- | ----------------------------------------------------------- |
| `type`                  | `normal`  | `dot` 始终显示圆点，忽略数值                                |
| `value`                 | 无        | 静态值，没有动态值时使用                                    |
| `valueKey`              | 无        | 动态值的键                                                  |
| `showZero`              | `false`   | 值为 `0` 时是否显示                                         |
| `variant`               | `default` | `default`、`primary`、`info`、`success`、`warning`、`error` |

设为 `null`、`undefined` 或空字符串会隐藏角标。要恢复静态 `value`，调用 `clearMenuBadgeValues([key])`。

### 权限与路径

下表的 `userInfo` 类型为 `Api.Auth.UserInfo | null | undefined`，只读取 `roles`。

| 函数                                            | 返回值                            | 作用                                                                      |
| ----------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------- |
| `hasAnyRoutePermission(permissions, userInfo?)` | `boolean`                         | 用户是否拥有任一角色。`permissions` 为空时返回 `true`                     |
| `hasRoutePermission(routeMeta, userInfo?)`      | `boolean`                         | 检查一个 `Router.Meta \| undefined` 的 `permissions`                      |
| `hasMatchedRoutePermission(matches, userInfo?)` | `boolean`                         | 检查匹配链路，每一级都必须通过。用于静态模式的守卫                        |
| `hasAuthorizedRoutePath(path, userInfo?)`       | `boolean`                         | 动态模式下检查路径是否在后端菜单中且角色匹配。**静态模式始终返回 `true`** |
| `getQuickReferenceMenuByPath(path)`             | `Menu.QuickReferenceMenu \| null` | 在所有分类中查找菜单，不触发重新渲染                                      |
| `normalizePath(path)`                           | `string`                          | 去掉末尾一个 `/`，根路径 `/` 除外                                         |

`path` 使用路由模板，传 `/orders/$id` 而非 `/orders/1`。守卫中可取 `matches.at(-1)?.fullPath`。

### 动态路由

| 函数                                               | 返回值                                                                    | 作用                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `createAdminDynamicRouteLoader(options)`           | `() => Promise<AdminLayoutsDynamicRoutes>`                                | 创建 `loadDynamicRoutes`。不缓存结果，由 `loadBackendRoutes` 决定 |
| `createBackendRouteNormalizer(routeTree)`          | `(response: Api.Route.BackendRouteResponse) => AdminLayoutsDynamicRoutes` | 创建可复用的转换函数，只遍历一次路由树                            |
| `normalizeBackendRouteResponse(response, options)` | `AdminLayoutsDynamicRoutes`                                               | 转换一次响应                                                      |
| `collectAvailableRoutePaths(routeTree)`            | `Set<string>`                                                             | 收集前端存在的全部路由模板                                        |

`CreateAdminDynamicRouteLoaderOptions` 必填 `routeTree` 和 `loadBackendRoutes: () => Promise<Api.Route.BackendRouteResponse>`。`NormalizeBackendRouteResponseOptions` 必填 `routeTree`。

响应格式为 `{ home?: string | null, routes: BackendRoutePayload[] }`，完整声明见 [route.d.ts](../types/api/route.d.ts)。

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

### useRoute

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

### 布局材料

`@shell/layouts/materials` 提供不依赖路由、权限和主题状态的基础组件。普通后台页面无需使用。这里的 `AdminLayout` 只负责排布插槽，与 `@shell/layouts` 的同名组件不同。

| 导出                  | 作用                                                                                               |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| `AdminLayout`         | 布局骨架，见下表                                                                                   |
| `PageTab`             | 单个标签页                                                                                         |
| `LAYOUT_SCROLL_EL_ID` | 滚动容器的默认元素 ID，两种滚动模式均适用。可用 `document.getElementById()` 获取容器并调整滚动位置 |
| `LAYOUT_MAX_Z_INDEX`  | 布局的最大层级，`100`                                                                              |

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

其他导出类型：`LayoutMode`、`LayoutScrollMode` 和 `PageTabMode` 是上述枚举值。`Slots`、`AdminLayoutContentConfig` 和 `AdminLayoutFooterConfig` 是 `AdminLayoutProps` 的组成部分。`ButtonTabProps` 是 `PageTabProps` 加 `div` 属性。`LayoutCssVars`、`LayoutCssVarsProps`、`PageTabCssVars` 和 `PageTabCssVarsProps` 描述内部的 `--soy-*` CSS 变量。

## 设计

```mermaid
flowchart LR
  Static[路由 staticData] --> Generator[菜单生成器]
  Backend[后端菜单] --> Normalizer[按路由树过滤] --> Generator
  User[用户角色] --> Generator
  Generator --> Menus[可见菜单]
  Generator --> Index[路径索引]
  Menus --> UI[菜单和搜索]
  Index --> Access[动态权限]
  Index --> Tabs[标签页和面包屑]
  Tabs --> Cache[页面缓存]
```

- **菜单和索引分开。** 隐藏的详情页不显示在菜单中，但标签页、面包屑和权限检查仍需要它的信息，所以一次生成两份结果。两种模式的节点先转换为相同结构，后续规则只有一套。
- **后端不能新增页面。** 动态菜单按前端路由树过滤，避免出现点击后 404 的菜单。
- **菜单通过 Portal 挂载。** 页头和侧栏只提供容器，`AdminMenu` 根据布局模式决定把哪些层级放到哪里。增加布局模式时，页头和侧栏无需了解菜单结构。
- **页面缓存使用路由快照。** 隐藏的页面继续渲染时，`Outlet` 和路由 Hook 仍会读取当前地址。因此每个缓存页都使用冻结的 router 副本，保证读到自己的路径和参数。
- **布局不依赖宿主。** 路由树、存储和接口通过 `setupAdminLayouts` 注入，业务内容通过插槽传入，所以源码可以原样复制到新项目。
- **布局材料独立。** `materials` 只处理尺寸、定位和滚动，业务状态留在上层。

## 行为约定

### 布局模式

模式由主题的 `layout.mode` 决定，可在主题抽屉中切换，或调用 `useTheme().setThemeLayout(mode)`。

| 模式                           | 页头             | 侧栏                             |
| ------------------------------ | ---------------- | -------------------------------- |
| `vertical`（默认）             | 折叠按钮和面包屑 | 全部菜单                         |
| `vertical-mix`                 | 面包屑           | 一级菜单，二级及以下在展开面板中 |
| `vertical-hybrid-header-first` | 一级菜单         | 二级菜单，三级及以下在展开面板中 |
| `horizontal`                   | 全部菜单         | 无                               |
| `top-hybrid-sidebar-first`     | 二级及以下       | 一级菜单                         |
| `top-hybrid-header-first`      | 一级菜单         | 二级及以下                       |

- 在混合模式中点击有子级的一级菜单默认只切换子菜单，不跳转。路由变化后，临时选择会重置。
- 开启 `sider.autoSelectFirstMenu` 后，在三种 `hybrid` 布局中点击一级菜单会进入其下第一个页面，跳过分割线和外链。没有可进入的页面时仍只切换子菜单。`vertical-mix` 不受影响。
- 宽度小于 576px 时强制使用 `vertical` 并折叠侧栏，抽屉中的布局切换无效。恢复宽度后还原之前的设置。
- `header.breadcrumb.visible` 和 `showIcon` 控制面包屑及其图标。面包屑只在 `vertical` 和 `vertical-mix` 的桌面宽度下显示。
- 开启 `tab.closeTabByMiddleClick` 后可用鼠标中键关闭标签，首页和固定标签除外。

### 菜单与权限

| 场景                          | 结果                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------- |
| 父级没有权限                  | 父级和全部子级都不进入菜单和索引                                                |
| 父级隐藏                      | 整个分支不显示，子级仍在索引中                                                  |
| 后端路径在前端不存在          | 丢弃该节点及其子级。`activeMenu` 和 `home` 不存在时置空，首页改用 `defaultHome` |
| 超级角色访问后端未返回的页面  | 拒绝访问。超级角色只跳过角色检查                                                |
| `initMenus` 加载失败          | 保留上次的菜单，错误抛给调用方                                                  |
| `menuNodeCallback` 在静态模式 | 对分类的布局路由和每个有 `staticData` 的路由调用，参数为路由 ID                 |
| `menuNodeCallback` 在动态模式 | 对每个后端节点调用，参数为**后端 ID**。不对布局路由调用，因此无法追加一级节点   |
| `query` 中有空键或重复键      | 忽略空键，重复键取最后一个                                                      |

### 标签页

| 场景                                 | 结果                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------------------- |
| 同一路由的参数改变                   | 更新已有标签的地址。需要分别打开时设置 `tab.multi`                                                |
| 刷新浏览器                           | 页面关闭前写入缓存，主题 `tab.cache` 开启时恢复，并过滤没有权限的页面                             |
| 手动固定后再次访问该标签             | 保留用户的固定状态，不受路由的 `tab.fixedIndex` 影响                                              |
| 重命名后再次访问该标签               | 地址不变时保留标题，地址变化后恢复为路由标题                                                      |
| 调用 `resetTabLabel`                 | 显示 `title` 而不是 `i18nKey` 的翻译，再次访问后恢复翻译                                          |
| 对首页调用关闭、固定或重命名         | 首页标签保持不变，但关闭操作可能跳到相邻标签。操作前用 `isTabRetain(tabId)` 判断                  |
| 同一事件中连续调用多个关闭或固定操作 | 各操作基于同一次渲染的列表，后一次会覆盖前一次。批量关闭使用 `clearTabs(excludes)`                |
| 当前分类中没有可访问的首页           | 不显示首页标签，其他标签照常使用。始终保留一个标签，`removeTab` 和 `clearTabs` 也不会关闭最后一个 |
| 切换账号                             | 宿主在渲染布局前从 `storage` 删除 `globalTabs`，旧标签便不会恢复。生成项目的登录流程已处理        |

### 页面缓存

- 缓存与标签页同步。关闭标签会销毁页面，`tab.visible` 为 `false` 时标签栏不再更新，离开页面后无法继续缓存。
- 隐藏的页面只设置 `display: none`，定时器和请求仍会运行，Effect 也不会清理。
- 没有设置 `tab.multi` 的页面，查询参数变化时保留实例，路径参数变化时重新挂载。
- `reloadPage()` 只重建当前页，其他缓存页不受影响。它不会清除 TanStack Query 的缓存。
- 动态模式下，后端的 `multiTab` 须与前端路由的 `tab.multi` 一致。标签 ID 使用前者，缓存键使用后者，不一致时缓存会失效。

### 其他

- `mixSiderFixed` 在布局挂载时从存储恢复，改变后立即保存。
- 菜单搜索匹配标题和当前语言的翻译，不含隐藏页面，等待 300ms 后执行。

## 开发与维护

| 修改目标                     | 涉及文件                                                                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 启动配置                     | [setup.ts](./setup.ts)                                                                                                                                       |
| 布局组合、侧栏宽度           | [AdminLayout.tsx](./AdminLayout.tsx)                                                                                                                         |
| 插槽                         | [context.tsx](./context.tsx) 的类型和 Provider、[AdminLayout.tsx](./AdminLayout.tsx) 的属性传递，再到使用插槽的组件                                          |
| 菜单生成、排序、索引         | [menu-generator.tsx](./features/menus/menu-generator.tsx)                                                                                                    |
| 后端字段转换                 | [dynamic-routes.ts](./features/menus/dynamic-routes.ts)、[route.d.ts](../types/api/route.d.ts)                                                               |
| 权限                         | [permissions.ts](./features/menus/permissions.ts)、[use-menus.ts](./features/menus/use-menus.ts)                                                             |
| 菜单标题、图标、角标         | [menu-renderer.tsx](./features/menus/menu-renderer.tsx)、[MenuBadge.tsx](./features/menus/MenuBadge.tsx)、[角标状态](./state/menus/use-admin-menu-badges.ts) |
| 选中、展开、菜单跳转         | [use-admin-menus.tsx](./state/menus/use-admin-menus.tsx)                                                                                                     |
| 各布局模式的菜单             | [admin-menu](./modules/admin-menu)，入口为 [AdminMenu.tsx](./modules/admin-menu/AdminMenu.tsx)                                                               |
| 标签页规则、标签栏、右键菜单 | [use-admin-tab.ts](./state/tabs/use-admin-tab.ts)、[shared.tsx](./state/tabs/shared.tsx)、[admin-tab](./modules/admin-tab)                                   |
| 页面缓存、切换动画           | [AdminContent.tsx](./modules/AdminContent.tsx)                                                                                                               |
| 页头、面包屑、搜索           | [admin-header](./modules/admin-header)、[admin-search](./modules/admin-search)                                                                               |
| 侧栏、Logo                   | [AdminSider.tsx](./modules/AdminSider.tsx)、[AdminLogo.tsx](./modules/AdminLogo.tsx)、[logo.ts](./modules/shared/logo.ts)                                    |
| 移动端切换、关闭前保存       | [AdminEffect.tsx](./state/AdminEffect.tsx)、[AdminTabEffect.tsx](./state/AdminTabEffect.tsx)                                                                 |
| 全局布局状态                 | [use-admin-state.ts](./state/use-admin-state.ts)                                                                                                             |
| 主题抽屉                     | [theme-drawer](./modules/theme-drawer)、[options.tsx](./options.tsx)                                                                                         |
| 骨架尺寸、层级、标签样式     | [admin-layout](./materials/libs/admin-layout)、[page-tab](./materials/libs/page-tab)                                                                         |
| 公开导出                     | [index.ts](./index.ts)、[materials/index.ts](./materials/index.ts)                                                                                           |

常见扩展需要同步修改：

- **路由元数据字段**：更新 [router.d.ts](../types/app/router.d.ts) 和 [route.d.ts](../types/api/route.d.ts)，再处理静态节点（`toStaticNodes`）和后端节点（`toBackendRoute`）。缺少任意一处都会造成两种模式表现不同。
- **布局模式**：更新 [union-key.d.ts](../types/app/union-key.d.ts)、[theme.d.ts](../theme/types/theme.d.ts)、[constant.ts](./constant.ts)、[options.tsx](./options.tsx)、[AdminMenu.tsx](./modules/admin-menu/AdminMenu.tsx)、[AdminHeader.tsx](./modules/admin-header/AdminHeader.tsx) 的配置表，以及抽屉的 [LayoutMode.tsx](./modules/theme-drawer/modules/layout/LayoutMode.tsx) 和 [LayoutModeCard.tsx](./modules/theme-drawer/components/LayoutModeCard.tsx)。
- **抽屉设置项**：先在 [`@shell/theme`](../theme/README_zh.md) 增加类型和默认值，再修改抽屉和实际读取它的组件。
- **界面文案**：同步更新 [各语言目录](../i18n/langs)。

修改时保持以下约束：

- 不导入 `@/*`、宿主接口或 `routeTree`，否则复制到独立项目后无法使用。业务功能通过配置或插槽传入。
- 先处理子节点，再判断 `menu.hide`。顺序反过来会让隐藏父级下的页面失去权限和标签页信息。
- 不要直接在 Portal 容器中渲染菜单。移动端和桌面端使用不同的侧栏元素，[MenuPortal.tsx](./modules/admin-menu/components/MenuPortal.tsx) 依靠 `key` 在切换时重新挂载。
- `AdminContent` 的快照依赖 TanStack Router 的内部 `stores` 结构。升级路由库后必须运行页面缓存测试。
- 菜单、标签页和角标使用 Jotai 全局 store，以便守卫和接口模块在组件外读取。

登录流程、守卫跳转、接口字段转换和业务插槽留在宿主。对所有后台都适用的菜单、标签页和布局行为才放入本模块。

## 验证

在 Skyroc 仓库根目录运行：

```bash
pnpm --filter @skyroc/web-admin-shell test __tests__/layouts
pnpm --filter @skyroc/web-admin-shell typecheck
```

测试位于 `packages/web/admin/__tests__/layouts`，不会复制到独立项目。

运行 `pnpm --filter admin-example dev`，登录后检查：

| 页面                   | 操作与预期结果                                                           |
| ---------------------- | ------------------------------------------------------------------------ |
| `/function/tab`        | 修改标题后标签立即更新。两个多标签按钮各打开一个标签，侧栏仍高亮当前菜单 |
| `/keep-alive-form`     | 输入内容后切换页面再返回，内容保留。关闭标签后重新打开，内容清空         |
| `/multi-menu`          | 在主题抽屉切换六种布局，多级菜单均能展开和跳转                           |
| `/function/super-page` | 只有 `R_SUPER` 可见，其他角色直接访问时跳到 `/403`                       |
| 任意页面               | 窗口缩小到 576px 以下时侧栏收起，恢复宽度后还原布局                      |

独立项目不含以上测试和示例页。在项目根目录运行 `pnpm typecheck` 和 `pnpm dev`，按[新增菜单页面](#新增菜单页面)添加一个页面，确认菜单、标签页和面包屑显示正确。
