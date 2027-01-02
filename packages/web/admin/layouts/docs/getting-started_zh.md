# 接入后台布局

[English](./getting-started.md) | 简体中文 · [Layouts](../README_zh.md)

如果项目由 `create-skyroc` 生成，直接[新增菜单页面](../README_zh.md#新增菜单页面)或[调整布局插槽](#自定义布局插槽)即可。自建应用从[初始化配置](#从零接入)开始。

## 生成项目的入口

| 已预置                                       | 位置                                              |
| -------------------------------------------- | ------------------------------------------------- |
| 启动配置                                     | `src/bootstrap.tsx`                               |
| 布局、页脚、通知铃铛、头像和 Logo            | `src/pages/(admin)/layout.tsx`                    |
| 登录后生成菜单，退出时清空菜单               | `src/features/auth/use-auth.ts`                   |
| 登录和权限守卫                               | `src/features/router/guard.ts`                    |
| 菜单分类、扩展节点、扩展组件和动态菜单加载器 | `src/features/menus/`，扩展节点和扩展组件默认为空 |
| 路由、分类和扩展组件的类型注册               | `src/types/router.d.ts`                           |

默认使用静态菜单（`VITE_AUTH_ROUTE_MODE=static`）。改用[动态菜单](./menus_zh.md#使用后端菜单)时需对接自己的接口，[多套布局](#增加一套布局)需自行添加。

## 自定义布局插槽

在 `src/pages/(admin)/layout.tsx` 中修改传给 `AdminLayout` 的属性，保留路由已有的 `beforeLoad` 守卫。下面的组件替换品牌标题，在页头右侧添加帮助链接，并保留路由页面作为内容区。

```tsx
import { AdminLayout as WebAdminLayout } from '@shell/layouts';

const AdminLayout = () => {
  return (
    <WebAdminLayout
      footer={<span>订单中心</span>}
      headerRightActions={<a href="/help">帮助</a>}
      logoTitle="订单管理"
    />
  );
};
```

将 `/help` 换成实际地址。页脚还受主题 `footer.visible` 控制。传入 `content` 会替换默认的 `<Outlet />`，一般无需设置。全部插槽见 [AdminLayout](./api_zh.md#adminlayout)。

## 从零接入

### 初始化配置

以下示例假定 TanStack Router 已生成路由树，且存在 `/(admin)` 布局和 `/home` 页面。渲染应用前，先初始化主题，再向 [`setupAdminLayouts`](./api_zh.md#启动配置) 传入路由树、分类和存储。

```ts
import { setupAdminLayouts } from '@shell/layouts';
import { setupTheme } from '@shell/theme';
import { createStorage } from '@skyroc/utils/web';

import { routeTree } from '@/features/router/routeTree.gen';

setupTheme({ storagePrefix: 'MY_APP_' });

setupAdminLayouts({
  defaultHome: '/home',
  defaultIcon: 'mdi:menu',
  menuCategories: { admin: { key: 'admin', layout: '/(admin)' } },
  permissionSuperRole: 'R_SUPER',
  routeMode: import.meta.env.VITE_AUTH_ROUTE_MODE === 'dynamic' ? 'dynamic' : 'static',
  routeTree,
  storage: createStorage<StorageType.Local>('local', 'MY_APP_')
});
```

示例默认使用静态菜单。改用动态模式时，还要在配置中传入 [`loadDynamicRoutes`](./menus_zh.md#使用后端菜单)。

### 挂载应用并初始化菜单

1. 用 `@skyroc/core-state` 的 `JotaiProvider` 包住应用。组件外的 API 写入它使用的全局 store，换成其他 Provider 会导致状态不同步。
2. 按[主题文档](../../theme/README_zh.md)挂载 `AntdProvider`，并[初始化 i18n](../../i18n/README_zh.md)。
3. 创建 router 时使用 `@skyroc/utils` 的 `parseQuery` 和 `stringifyQuery`，与标签页地址的序列化方式一致。
4. 在布局路由的 `beforeLoad` 中先获取用户信息，调用 `await initMenus(userInfo)`，再检查权限。
5. 在布局路由的 `component` 中渲染 `AdminLayout`。

在认证 Hook 中调用 `useMenus()` 取得 `initMenus`，将认证初始化函数通过 Router 的 `context` 传给守卫。不要在 `beforeLoad` 内调用 React Hook。每次登录初始化成功后即可复用菜单，退出时调用 `clearMenus()`。

### 检查访问权限

下面的函数只展示权限判断。调用前先确认用户已登录，且菜单初始化成功。`VITE_AUTH_ROUTE_MODE` 必须与启动配置中的 `routeMode` 一致。生成项目的 `guardAdminRoute` 已包含这些检查。

```ts
import { hasAuthorizedRoutePath, hasMatchedRoutePermission } from '@shell/layouts';
import { redirect } from '@tanstack/react-router';
import type { MakeRouteMatchUnion } from '@tanstack/react-router';

export function assertRouteAccess(matches: MakeRouteMatchUnion[], userInfo: Api.Auth.UserInfo) {
  const isDynamic = import.meta.env.VITE_AUTH_ROUTE_MODE === 'dynamic';
  const routePath = matches.at(-1)?.fullPath;
  const allowed = isDynamic
    ? Boolean(routePath && hasAuthorizedRoutePath(routePath, userInfo))
    : hasMatchedRoutePermission(matches, userInfo);

  if (!allowed) throw redirect({ to: '/403' });
}
```

## 增加一套布局

需要门户和管理端各自拥有独立菜单时，用菜单分类区分它们。若只想把同一套菜单移到页头或侧栏，直接[切换布局模式](./layout-modes_zh.md#切换布局)。

在 `src/features/menus/menu-category.ts` 添加分类，并将更新后的 `menuCategories` 传给 `setupAdminLayouts`。在 `src/pages/(portal)/layout.tsx` 创建根级布局路由，沿用认证守卫并给布局组件传入 `categoryKey`。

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

动态模式下，后端顶层节点要用 `layout: 'portal'` 指定分类，省略时归到第一个分类。接入后按[独立项目验证](./development_zh.md#独立项目验证)检查菜单、标签页和面包屑。
