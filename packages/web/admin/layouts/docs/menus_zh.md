# 菜单与权限

[English](./menus.md) | 简体中文 · [Layouts](../README_zh.md)

生成的 Admin 项目默认使用[静态菜单](#静态菜单)。后端按用户下发可访问页面时，使用[动态菜单](#使用后端菜单)。两种模式都要求前端已有对应的页面路由。

## 从路由到菜单

登录后，宿主在 `src/features/auth/use-auth.ts` 中将当前用户信息传给 `initMenus`。[`useMenus()`](../features/menus/use-menus.ts) 按[菜单分类](./getting-started_zh.md#菜单分类)保存两份结果。

| 结果                  | 包含哪些页面                                                         | 谁使用                                     |
| --------------------- | -------------------------------------------------------------------- | ------------------------------------------ |
| `menus`               | 当前用户可见的菜单树，同级按 `menu.order` 从小到大排列，默认值为 `0` | 页头、侧栏、菜单搜索                       |
| `quickReferenceMenus` | 按路由模板查找的路径索引，包含有权限的隐藏页面                       | 动态路由守卫、标签页、面包屑、菜单选中状态 |

例如，用户打开 `/orders/42` 时，索引中对应的键是 `/orders/$id`。详情页可以不出现在菜单里，同时保留自己的标签页并高亮订单列表。[`useAdminMenus()`](../state/menus/use-admin-menus.tsx) 在当前布局分类中查找详情页，再根据 `menu.activeMenu` 找到要选中和展开的菜单。

菜单搜索在停止输入 300 ms 后匹配当前分类的原始标题和当前语言的译文，忽略大小写和首尾空格。隐藏页面和分割线不会出现在结果里。

## 静态菜单

按[订单列表和详情页示例](../README_zh.md#新增菜单页面)配置 `staticData`。从配置的布局路由往下，[菜单生成器](../features/menus/menu-generator.tsx)只遍历有 `staticData` 的子路由。中间路由缺少 `staticData`，整条分支都会被跳过。

- 要**隐藏入口**，在详情页设置 `menu: { hide: true, activeMenu: '/orders' }`，保留索引并高亮列表页。
- 要**限制访问**，在相应路由上声明 `permissions`。生成项目的守卫调用 `hasMatchedRoutePermission(matches, userInfo)`，匹配链上的每一级都要通过，同一级有多个角色时满足一个即可。未设置角色或数组为空时该级不限制。

在静态模式下，`hasAuthorizedRoutePath()` 始终返回 `true`。菜单中没有某个页面，也不能据此判断用户能否直接访问它。字段说明见[路由元数据](./api_zh.md#路由元数据)。

## 使用后端菜单

将 `VITE_AUTH_ROUTE_MODE` 设为 `dynamic`。生成项目的 `src/bootstrap.tsx` 已将下面的加载器传给 `setupAdminLayouts` 的 `loadDynamicRoutes`。在 `loadBackendRoutes` 中请求接口并返回 `Api.Route.BackendRouteResponse`。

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

**同时返回首页和允许访问的隐藏页面。** `home` 只指定首页地址。守卫调用 `hasAuthorizedRoutePath()` 时，目标路由必须已进入路径索引，且用户角色满足要求，否则会跳转到 `/403`。

例如，前端已有订单列表和详情页时，可在返回的 `routes` 数组中加入 `ordersRoute`。

```ts
const ordersRoute = {
  id: 'orders',
  path: '/orders',
  handle: { roles: ['R_ADMIN'], title: '订单' },
  children: [
    {
      id: 'order-detail',
      path: '/orders/:id',
      handle: { activeMenu: '/orders', hideInMenu: true, multiTab: true, title: '订单详情' }
    }
  ]
} satisfies Api.Route.BackendRoutePayload;
```

[后端路由转换器](../features/menus/dynamic-routes.ts)把 `/orders/:id` 转成 `/orders/$id`，再与前端路由树核对。接口需要用 `children` 提供层级，单独返回 `parentId` 不会自动组树。使用多标签页时，后端 `multiTab` 与前端 `tab.multi` 应保持一致，详见[标签页与缓存](./tabs-and-cache_zh.md)。完整字段见[动态路由](./api_zh.md#动态路由)。

## 超级角色

生成项目的 `src/bootstrap.tsx` 把 `import.meta.env.VITE_STATIC_SUPER_ROLE` 传给 `permissionSuperRole`，模板默认值为 `R_SUPER`。这个配置告诉布局**哪个角色可以跳过菜单和路由的角色检查**。当前用户的 `userInfo.roles` 必须包含这个字符串，配置本身不会给用户分配角色。

以要求 `R_ADMIN` 的订单页为例，假设页面存在，动态模式下后端也返回了该页面。

| `userInfo.roles` | 配置 `permissionSuperRole: 'R_SUPER'` | 省略该选项或传空字符串 |
| ---------------- | ------------------------------------- | ---------------------- |
| `['R_ADMIN']`    | 通过，符合页面要求                    | 通过                   |
| `['R_SUPER']`    | 通过，跳过角色检查                    | 拒绝                   |
| `['R_USER']`     | 拒绝                                  | 拒绝                   |

虽然变量名带有 `STATIC`，[角色检查](../features/menus/permissions.ts)在两种模式下都会执行。静态模式检查路由链的 `permissions`，动态模式检查由后端 `handle.roles` 转换的权限。超级角色仍需登录，不能让隐藏菜单自动显示，也不能访问动态菜单索引中不存在的页面。后端接口仍按服务端的权限规则处理请求。

## 更新角标

### 在侧栏显示角标

不需要开启全局开关。展开侧栏，在[订单列表路由](../README_zh.md#新增菜单页面)的 `staticData.menu` 下设置 `badge`，保留原来的图标、排序等字段。按预期效果选择一种配置。

| 希望看到的效果       | `staticData.menu` 中的配置                                | 还需要做什么             |
| -------------------- | --------------------------------------------------------- | ------------------------ |
| 固定数字 3           | `badge: { value: 3 }`                                     | 无                       |
| 常驻红点             | `badge: { type: 'dot', variant: 'error' }`                | 无，圆点忽略数值         |
| 接口返回的待处理数量 | `badge: { valueKey: 'orders.pending', variant: 'error' }` | 在拿到数量后写入同名的键 |

动态菜单使用后端节点的 `handle.badge`。节点没有 `handle` 时，内置加载器才读取 `meta.badge`。两者使用上表中相同的角标对象，动态模式不会合并前端路由的 `staticData.menu.badge`。

### 写入动态数量

**`valueKey` 没有默认值。** `orders.pending` 是业务自定义的字符串，和路由路径、菜单分类都没有自动关联。使用同一个键的菜单会共享数值。只声明 `valueKey` 不会自动发请求，首次写入前角标为空。

如果希望用户一登录就看到数量，在登录后的数据加载完成时写入，别等订单页挂载。下例演示三种独立操作。

```ts
import { clearMenuBadgeValues, setMenuBadgeValue } from '@shell/layouts';

setMenuBadgeValue('orders.pending', 12); // 显示 12
setMenuBadgeValue('orders.pending', null); // 隐藏，保留这个键
clearMenuBadgeValues(['orders.pending']); // 删除键，恢复静态 value，未设置则隐藏
```

- 要在等待接口时先显示 3，配置 `badge: { value: 3, valueKey: 'orders.pending' }`。数字 `0` 默认隐藏，设置 `showZero: true` 可显示零。
- 要让不同用户的计数互不影响，退出时调用 `clearMenuBadgeValues()`。`clearMenus()` 只清理菜单数据。
- 若写入后仍看不到角标，先核对键名和菜单来源，再展开侧栏。混合布局的图标列折叠时不渲染角标。更多字段见[菜单角标 API](./api_zh.md#菜单角标)。

## 追加分割线和扩展组件

`menuNodeCallback` 为指定节点追加子节点。下面的静态菜单示例在 `/(admin)` 下插入一级分割线，分割线参与同级排序，但不进入路径索引。

```ts
// src/features/menus/menu-config.ts
import type { MenuNodeCallback } from '@shell/layouts';

export const menuNodeCallback: MenuNodeCallback = routeId => {
  if (routeId !== '/(admin)') return [];

  return [{ id: 'main-divider', menu: { order: 10, type: 'divider' } }];
};
```

在标题旁显示自定义内容时，注册一个接收 `GeneratedMenu` 的组件。它可以和角标同时显示。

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

在静态路由中设置 `menu: { extra: 'Beta' }`，或在后端节点的 `handle` 中设置 `extra: 'Beta'`。没有注册的组件会被忽略。

## 行为约定

| 场景                               | 结果                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------- |
| 父级没有权限                       | 父级和全部子级都不进入菜单和索引                                                      |
| 父级隐藏                           | 整个分支不显示，有权限的子级仍在索引中                                                |
| 后端路径在前端不存在               | 丢弃该节点及其子级。无效的 `activeMenu` 和 `home` 会被置空，首页改用 `defaultHome`    |
| 超级角色访问动态索引中不存在的页面 | 拒绝访问。超级角色只跳过角色检查                                                      |
| `initMenus` 加载失败               | 保留上次的菜单、索引和首页，错误抛给调用方                                            |
| `menuNodeCallback` 在静态模式      | 对分类的布局路由和每个遍历到的有 `staticData` 的路由调用，参数为路由 ID               |
| `menuNodeCallback` 在动态模式      | 对转换后的每个后端节点调用，参数为**后端 ID**。不对布局路由调用，因此无法追加一级节点 |
| `query` 中有空键或重复键           | 忽略空键，重复键取最后一个                                                            |

## 排查问题

- **能打开页面，却找不到菜单时**，用 `getQuickReferenceMenuByPath('/orders/$id')` 查索引。查得到时检查页面和祖先的隐藏设置，以及[布局分类](./getting-started_zh.md#增加一套布局)。查不到时，静态模式逐级检查 `staticData`，动态模式核对后端路径与前端路由模板。
- **动态详情页跳到 `/403` 时**，确认守卫在 `await initMenus(userInfo)` 之后检查权限。检查接口是否返回了详情节点、父级是否通过角色检查，以及守卫是否传入路由模板 `/orders/$id`。完整规则见[权限与路径](./api_zh.md#权限与路径)。
- **打开带路径参数的页面时**，`routerPushByKey` 不会填充 `$id`。在列表页使用 TanStack Router 的 `navigate({ to: '/orders/$id', params: { id: '42' } })` 打开具体记录。
