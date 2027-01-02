# 架构与数据流

[English](./architecture.md) | 简体中文 · [Layouts](../README_zh.md)

以[订单列表与详情页](../README_zh.md#新增菜单页面)为例。用户打开 `/orders/42?from=list` 时，侧栏高亮“订单”，标签显示“订单详情”，页面拿到的参数是 `42`。这三个结果来自同一次导航，各自使用的路径却不同。

## 打开订单详情页

### 1. 建立菜单和索引

宿主在渲染前调用 [`setupAdminLayouts`](../setup.ts) 注入路由树、菜单分类、存储适配器和动态菜单加载器。认证模块拿到用户信息后，调用 [`initMenus(userInfo)`](../features/menus/use-menus.ts) 生成该用户的菜单。

静态模式读取前端路由的 `staticData`。动态模式的[内置加载器](../features/menus/dynamic-routes.ts)先将后端的 `/orders/:id` 转为 `/orders/$id`，再按前端路由树过滤，避免生成没有对应页面的入口。两种来源和扩展节点都交给[同一个生成器](../features/menus/menu-generator.tsx)处理。

生成器先校验角色。通过后，它把路径写入索引，递归处理子节点，最后再根据 `menu.hide` 决定是否返回可见菜单项。这个顺序让隐藏的详情页仍可被查到，也让没有权限的分支在写入索引之前就被跳过。

| 结果                  | 订单示例                        | 用途                                             |
| --------------------- | ------------------------------- | ------------------------------------------------ |
| `allMenus`            | 只显示 `/orders`                | 渲染菜单和搜索结果                               |
| `quickReferenceMenus` | 包含 `/orders` 和 `/orders/$id` | 查找路由信息、检查动态访问权限、构建标签和面包屑 |

静态守卫检查路由匹配链的角色。动态守卫依赖上面的索引，因此接口还需要返回允许访问的隐藏详情页。两种模式的实际配置见[菜单与权限](./menus_zh.md)。

### 2. 解析当前位置

[`useRoute()`](../features/use-route.ts) 从最深一级路由匹配中取出路径和参数。[`useAdminMenus()`](../state/menus/use-admin-menus.tsx) 根据 `AdminLayout` 的 `categoryKey` 选择当前分类，再查找该分类中的页面。

| 值                | 本次导航               | 谁使用它                              |
| ----------------- | ---------------------- | ------------------------------------- |
| `originPath`      | `/orders/$id`          | 菜单索引和默认单开标签                |
| `pathname`        | `/orders/42`           | 单开页面的 React 实例标识             |
| `fullPath`        | `/orders/42?from=list` | 开启 `tab.multi` 后的标签 ID 和缓存键 |
| `menu.activeMenu` | `/orders`              | 隐藏详情页要高亮的菜单                |

因此 `currentMenu` 仍指向详情页，`selectedKey` 却指向列表页。[面包屑](../modules/admin-header/components/Breadcrumb.tsx)根据选中项拼出上级路径，再补上当前详情页。[标签栏](../modules/admin-tab/AdminTab.tsx)按详情页自己的元数据创建或更新标签。

### 3. 切换到另一张订单

若详情页同时开启 `tab.multi` 和 `keepAlive`，从订单 42 切到订单 43 时，[`AdminContent`](../modules/AdminContent.tsx) 会隐藏订单 42 的内容并保留它的路由快照。如果两个页面都读取实时路由，隐藏页面的 `Outlet` 和路由 Hook 也会读到订单 43。

每个缓存页因此使用自己的 Router 副本，其中 `stores` 提供该页最后一次激活时的位置和匹配结果。关闭标签后，对应缓存项也会移除。浏览器重新加载时只能恢复存储中的标签数据，页面实例需要重新创建。具体规则见[标签 ID 和缓存键](./tabs-and-cache_zh.md#标签-id-和缓存键)。

## 布局如何组合

[`AdminLayout`](../AdminLayout.tsx) 读取[主题设置](../../theme/README_zh.md)和[运行时状态](../state/use-admin-state.ts)，计算侧栏宽度、各区域是否显示和滚动方式，再把页头、侧栏、标签栏和内容交给[布局骨架](../materials/README_zh.md)排布。

页头和侧栏提供挂载容器。[`AdminMenu`](../modules/admin-menu/AdminMenu.tsx) 选择当前模式，通过 Portal 将不同层级的菜单放进对应容器。切换[布局模式](./layout-modes_zh.md)时可以重新分配菜单位置，沿用已生成的菜单和索引。

## 修改应该放在哪一层

| 需求                                   | 负责位置                                            | 原因                                                               |
| -------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------ |
| 对接业务接口、决定登录跳转、替换头像   | 宿主应用的[启动配置和插槽](./getting-started_zh.md) | Shell 可以原样复制到其他应用，无需导入宿主代码                     |
| 调整用户的默认布局偏好                 | [主题模块](../../theme/README_zh.md)                | 默认设置和主题持久化由它管理                                       |
| 修改菜单、标签规则或当前页面的交互状态 | `layouts/features` 和 `layouts/state`               | 守卫和组件外的 API 通过同一个 Jotai store 共享菜单、标签和角标数据 |
| 调整插槽排布、滚动容器或标签样式       | [`materials`](../materials/README_zh.md)            | 基础组件只接收属性与事件，不读取路由和权限                         |

准备动手时，可在[开发与维护](./development_zh.md)查具体文件、需要同步修改的位置和验证方法。
