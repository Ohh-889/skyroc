# Layouts

[English](./README.md) | 简体中文 · [API](./docs/api_zh.md)

Admin Shell 的后台布局。它根据路由生成菜单，并提供标签页、页面缓存、面包屑、菜单搜索、主题抽屉和六种布局模式。

宿主应用负责登录、路由守卫、菜单接口、存储前缀，以及 Logo、页脚、头像等业务内容。布局尺寸和显示开关保存在 [`@shell/theme`](../theme/README_zh.md)。

统一从 `@shell/layouts` 导入。仓库内它指向 `packages/web/admin/layouts`，`create-skyroc` 生成的独立项目指向 `src/framework/layouts`。

## 按需求查阅

| 我想做什么                                 | 从哪里开始                                                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| 把已有页面加到侧栏，让详情页高亮列表       | [新增菜单页面](#新增菜单页面)                                                                                 |
| 在现有项目中替换 Logo、页头操作或页脚      | [布局插槽](./docs/getting-started_zh.md#自定义布局插槽)                                                       |
| 接入新应用，或给另一组页面独立的导航       | [从零接入](./docs/getting-started_zh.md#从零接入) · [增加一套布局](./docs/getting-started_zh.md#增加一套布局) |
| 接入后端菜单，排查菜单缺失或访问时出现 403 | [菜单与权限](./docs/menus_zh.md) · [使用后端菜单](./docs/menus_zh.md#使用后端菜单)                            |
| 显示待办数量或自定义菜单内容               | [更新角标](./docs/menus_zh.md#更新角标) · [菜单扩展](./docs/menus_zh.md#追加分割线和扩展组件)                 |
| 同时打开多张订单，切换时保留各自的草稿     | [标签页与页面缓存](./docs/tabs-and-cache_zh.md)                                                               |
| 切换菜单位置，调整侧栏宽度和移动端表现     | [六种布局模式](./docs/layout-modes_zh.md)                                                                     |
| 查找属性、参数、返回值或默认值             | [完整 API](./docs/api_zh.md) · [路由元数据](./docs/api_zh.md#路由元数据)                                      |
| 只使用布局骨架或单个标签页                 | [布局基础组件](./materials/README_zh.md)                                                                      |
| 修改框架实现或定位测试                     | [架构与数据流](./docs/architecture_zh.md) · [开发与维护](./docs/development_zh.md)                            |

## 新增菜单页面

`create-skyroc` 生成的 Admin 项目已完成布局接入，默认使用静态菜单（`VITE_AUTH_ROUTE_MODE=static`）。在 `src/pages/(admin)/orders/index.tsx` 声明 `staticData`，订单列表就会出现在有权限用户的菜单中。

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

这个示例要求用户具有 `R_ADMIN` 或配置的[超级角色](./docs/menus_zh.md#超级角色)。**布局下的页面路由如果没有 `staticData`，菜单生成器会连同它的子路由一起跳过。**

这里的 `orders.pending` 是自己取的名字。只配置 `valueKey` 时，角标起初不显示。调用 `setMenuBadgeValue('orders.pending', 12)` 后，“订单”旁会显示 12。固定数字和红点见[侧栏角标示例](./docs/menus_zh.md#更新角标)。

详情页 `/(admin)/orders/$id` 与列表页分别声明权限。下面的配置会隐藏详情页入口、高亮订单菜单，并允许同时打开多条订单。

```ts
const staticData = {
  menu: { activeMenu: '/orders', hide: true },
  permissions: ['R_ADMIN'],
  tab: { multi: true },
  title: '订单详情'
} satisfies Router.Meta;
```

路由 ID 和路径类型由开发服务器根据页面文件生成。新建页面后先运行 `pnpm dev`，再做类型检查。全部字段见[路由元数据](./docs/api_zh.md#路由元数据)。

## 常用 Hook 和方法

| 需求                                           | 使用                                                              |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| 判断移动端、刷新当前页、折叠侧栏、打开主题抽屉 | [`useAdminState()`](./docs/api_zh.md#useadminstate)               |
| 关闭、固定、重命名标签页                       | [`useAdminTab()`](./docs/api_zh.md#useadmintab)                   |
| 更新菜单角标                                   | 组件外也可用的 [`setMenuBadgeValue()`](./docs/api_zh.md#菜单角标) |
| 读取当前路由的路径、参数和元数据               | [`useRoute()`](./docs/api_zh.md#useroute)                         |
| 读取当前布局的菜单、选中项，按菜单跳转         | [`useAdminMenus()`](./docs/api_zh.md#useadminmenus)               |
| 登录后生成菜单、退出时清空、获取首页           | [`useMenus()`](./docs/api_zh.md#usemenus)，通常只在认证模块使用   |

`useMenus()` 管理所有分类的原始菜单。`useAdminMenus()` 在此基础上取出当前分类，并计算选中状态和可渲染的菜单项。业务页面一般用后者。

[在页面操作标签页和角标](./docs/tabs-and-cache_zh.md#在页面操作标签页和角标)

## 架构概览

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

隐藏详情页只影响菜单显示。只要页面仍在路径索引中，布局就能找到它的标签和面包屑信息。详见[订单详情页的数据流](./docs/architecture_zh.md#打开订单详情页)。

## 开发与维护

改动前先按[源码入口](./docs/development_zh.md#源码入口)定位文件。修改菜单字段时同时检查静态和动态模式，升级路由库时重点检查页面缓存。运行命令和手动检查项见[验证](./docs/development_zh.md#验证)。
