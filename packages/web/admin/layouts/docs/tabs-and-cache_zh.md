# 标签页与页面缓存

[English](./tabs-and-cache.md) | 简体中文 · [Layouts](../README_zh.md)

要让两笔订单的详情页分别保留草稿，在详情路由的 `staticData` 中同时开启 `tab.multi` 和 `keepAlive`。要在刷新浏览器后恢复打开的标签列表，在主题中开启 `tab.cache`。它不会保存表单内容。

## 多开详情页并保留草稿

```ts
// src/pages/(admin)/orders/$id.tsx
const staticData = {
  keepAlive: true,
  menu: { activeMenu: '/orders', hide: true },
  permissions: ['R_ADMIN'],
  tab: { multi: true },
  title: '订单详情'
} satisfies Router.Meta;
```

将 `staticData` 放进详情路由的 `createFileRoute` 配置中。用 TanStack Router 的 `navigate()` 打开 `/orders/1`，输入草稿后再打开 `/orders/2`。切回第一个标签，草稿应保留。关闭该标签再打开这笔订单，页面会重新挂载。

## 在页面操作标签页和角标

下面的示例演示如何刷新当前页、重命名或关闭当前标签，以及更新订单菜单角标。要显示角标，把列表路由的 `menu.badge.valueKey` 设为 `orders.pending`。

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

完整方法和参数见 [useAdminTab](./api_zh.md#useadmintab)、[useAdminState](./api_zh.md#useadminstate) 和 [菜单角标](./api_zh.md#菜单角标)。

## 标签 ID 和缓存键

[AdminTab](../modules/admin-tab/AdminTab.tsx) 在挂载时初始化标签列表，之后监听 `route.fullPath`。每次地址变化时，`addTab` 用路由模板在当前分类的菜单索引中查找页面。隐藏的详情页只要还在索引中，就能生成标签。直接调用 `addTab` 只会更新标签状态，页面跳转交给路由。

以 `/orders/1?from=list` 为例，标签 ID 决定复用哪个标签，缓存键决定保留哪个页面，内容节点的 React `key` 决定是否重新挂载。

| 配置              | 标签 ID 和缓存键      | 内容节点的 React `key` | 参数变化时                                                 |
| ----------------- | --------------------- | ---------------------- | ---------------------------------------------------------- |
| 默认单开          | `/orders/$id`         | `/orders/1`            | 只改查询参数时复用实例，改变路径参数时在同一标签内重新挂载 |
| `tab.multi: true` | `/orders/1?from=list` | `/orders/1?from=list`  | 路径或查询参数不同就分别打开，启用缓存后各自保留状态       |

**动态菜单要对齐前后端配置。** 标签 ID 使用菜单索引里的 `tab.multi`，由后端 `handle.multiTab` 转换而来。页面缓存键使用前端路由的 `staticData.tab.multi`。如果后端按完整地址开标签，前端却按 `/orders/$id` 缓存，切走时两个键无法匹配，草稿会丢失。还要让后端返回 `handle.keepAlive: true`，这样该标签离开后仍在缓存列表中。

## 页面生命周期

1. **进入页面。** [AdminContent](../modules/AdminContent.tsx) 收集所有开启 `keepAlive` 的标签 ID。当前路由声明了 `keepAlive` 时会先补入当前缓存键，即使标签栏尚未完成更新也能缓存。
2. **切换标签。** 普通页面卸载。缓存页用 `display: none` 隐藏，继续使用最近一次激活时的路由快照，让 `Outlet` 和路由 Hook 读到自己的路径和参数。
3. **关闭标签。** 对应页面从缓存中移除。关闭当前标签时优先跳到右侧标签，其次是左侧，最后是首页。关闭后台标签不会跳转。
4. **刷新当前页。** `reloadPage()` 暂时移除当前页面再重新挂载，保留其他缓存页。
5. **刷新浏览器。** [AdminTabEffect](../state/AdminTabEffect.tsx) 在 `beforeunload` 时调用 `cacheTabs()` 写入 `globalTabs`。重新挂载标签栏时会根据当前分类重建首页，按 `tab.cache` 决定是否恢复其他标签，并用菜单索引过滤失效的路由。所有页面实例都会重建。

## 标签页行为

| 场景                                 | 结果                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------------------- |
| 同一路由的参数改变                   | 更新已有标签的地址。需要分别打开时设置 `tab.multi`                                                |
| 刷新浏览器                           | 页面关闭前写入缓存，主题 `tab.cache` 开启时恢复，并过滤没有权限的页面                             |
| 手动固定后再次访问该标签             | 保留用户的固定状态，不受路由的 `tab.fixedIndex` 影响                                              |
| 重命名后再次访问该标签               | 地址不变时保留标题，地址变化后恢复为路由标题                                                      |
| 调用 `resetTabLabel`                 | 立即显示路由 `i18nKey` 对应的译文，未配置翻译键时显示 `title`                                     |
| 对首页调用关闭、固定或重命名         | 首页标签保持不变，但关闭操作可能跳到相邻标签。操作前用 `isTabRetain(tabId)` 判断                  |
| 同一事件中连续调用多个关闭或固定操作 | 各操作基于同一次渲染的列表，后一次会覆盖前一次。批量关闭使用 `clearTabs(excludes)`                |
| 当前分类中没有可访问的首页           | 不显示首页标签，其他标签照常使用。始终保留一个标签，`removeTab` 和 `clearTabs` 也不会关闭最后一个 |
| 切换账号                             | 宿主在渲染布局前从 `storage` 删除 `globalTabs`，旧标签便不会恢复。生成项目的登录流程已处理        |
| 中键关闭标签                         | 开启 `tab.closeTabByMiddleClick` 后生效。首页、固定标签和无首页时仅剩的标签均受保护               |

## 常见问题

- **离开后草稿丢失。** 检查主题的 `tab.visible`。关闭标签栏会停止跟踪新页面，离开后就无法靠标签保留这些页面。再检查菜单索引、`keepAlive` 和多开配置是否一致。
- **切走后定时器和请求还在运行。** 隐藏不会触发卸载清理。需要暂停的任务应根据页面是否活跃单独控制。
- **刷新后仍显示旧数据。** `reloadPage()` 不会清除 TanStack Query 的缓存。需要重新请求时，在业务代码中刷新相应查询。

## 源码与测试

[shared.tsx](../state/tabs/shared.tsx) 计算标签 ID、合并再次访问的标签。[use-admin-tab.ts](../state/tabs/use-admin-tab.ts) 管理打开、关闭、固定和恢复。[dynamic-routes.ts](../features/menus/dynamic-routes.ts) 转换后端字段。

在 Skyroc 仓库的 `packages/web/admin/__tests__/layouts/` 下，`state/admin-tabs.test.ts` 覆盖标签状态，`state/admin-tab.test.tsx` 覆盖交互，`admin-content.test.tsx` 覆盖草稿隔离、路由快照和刷新。运行方式见[开发与维护](./development_zh.md)。
