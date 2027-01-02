# 开发与维护

[English](./development.md) | 简体中文 · [Layouts](../README_zh.md)

先看[架构与数据流](./architecture_zh.md)，再按下表找到修改入口。改动后按[验证步骤](#验证)检查受影响的行为。

## 源码入口

| 修改目标                     | 涉及文件                                                                                                                                                        |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 启动配置                     | [setup.ts](../setup.ts)                                                                                                                                         |
| 布局组合、侧栏宽度           | [AdminLayout.tsx](../AdminLayout.tsx)                                                                                                                           |
| 插槽                         | [context.tsx](../context.tsx) 的类型和 Provider、[AdminLayout.tsx](../AdminLayout.tsx) 的属性传递，再到使用插槽的组件                                           |
| 菜单生成、排序、索引         | [menu-generator.tsx](../features/menus/menu-generator.tsx)                                                                                                      |
| 后端字段转换                 | [dynamic-routes.ts](../features/menus/dynamic-routes.ts)、[route.d.ts](../../types/api/route.d.ts)                                                              |
| 权限                         | [permissions.ts](../features/menus/permissions.ts)、[use-menus.ts](../features/menus/use-menus.ts)                                                              |
| 菜单标题、图标、角标         | [menu-renderer.tsx](../features/menus/menu-renderer.tsx)、[MenuBadge.tsx](../features/menus/MenuBadge.tsx)、[角标状态](../state/menus/use-admin-menu-badges.ts) |
| 选中、展开、菜单跳转         | [use-admin-menus.tsx](../state/menus/use-admin-menus.tsx)                                                                                                       |
| 各布局模式的菜单             | [admin-menu](../modules/admin-menu)，入口为 [AdminMenu.tsx](../modules/admin-menu/AdminMenu.tsx)                                                                |
| 标签页规则、标签栏、右键菜单 | [use-admin-tab.ts](../state/tabs/use-admin-tab.ts)、[shared.tsx](../state/tabs/shared.tsx)、[admin-tab](../modules/admin-tab)                                   |
| 页面缓存、切换动画           | [AdminContent.tsx](../modules/AdminContent.tsx)                                                                                                                 |
| 页头、面包屑、搜索           | [admin-header](../modules/admin-header)、[admin-search](../modules/admin-search)                                                                                |
| 侧栏、Logo                   | [AdminSider.tsx](../modules/AdminSider.tsx)、[AdminLogo.tsx](../modules/AdminLogo.tsx)、[logo.ts](../modules/shared/logo.ts)                                    |
| 移动端切换、关闭前保存       | [AdminEffect.tsx](../state/AdminEffect.tsx)、[AdminTabEffect.tsx](../state/AdminTabEffect.tsx)                                                                  |
| 全局布局状态                 | [use-admin-state.ts](../state/use-admin-state.ts)                                                                                                               |
| 主题抽屉                     | [theme-drawer](../modules/theme-drawer)、[options.tsx](../options.tsx)                                                                                          |
| 骨架尺寸、层级、标签样式     | [admin-layout](../materials/libs/admin-layout)、[page-tab](../materials/libs/page-tab)                                                                          |
| 公开导出                     | [index.ts](../index.ts)、[materials/index.ts](../materials/index.ts)                                                                                            |

## 扩展时要同步修改哪些地方

- 新增**路由元数据字段**时，更新 [router.d.ts](../../types/app/router.d.ts) 和 [route.d.ts](../../types/api/route.d.ts)，再处理静态节点（`toStaticNodes`）和后端节点（`toBackendRoute`）。缺少任意一处都会造成两种模式表现不同。
- 新增**布局模式**时，更新 [union-key.d.ts](../../types/app/union-key.d.ts)、[theme.d.ts](../../theme/types/theme.d.ts)、[constant.ts](../constant.ts)、[options.tsx](../options.tsx)、[AdminMenu.tsx](../modules/admin-menu/AdminMenu.tsx)、[AdminHeader.tsx](../modules/admin-header/AdminHeader.tsx) 的配置表，以及抽屉的 [LayoutMode.tsx](../modules/theme-drawer/modules/layout/LayoutMode.tsx) 和 [LayoutModeCard.tsx](../modules/theme-drawer/components/LayoutModeCard.tsx)。
- 新增**抽屉设置项**时，先在 [`@shell/theme`](../../theme/README_zh.md) 增加类型和默认值，再修改抽屉和实际读取它的组件。
- 修改**界面文案**时，同步更新 [各语言目录](../../i18n/langs)。

## 修改时的约束

- 不导入 `@/*`、宿主接口或 `routeTree`，否则复制到独立项目后无法使用。业务功能通过配置或插槽传入。
- 先处理子节点，再判断 `menu.hide`。顺序反过来会让隐藏父级下的页面失去权限和标签页信息。
- 不要直接在 Portal 容器中渲染菜单。移动端和桌面端使用不同的侧栏元素，[MenuPortal.tsx](../modules/admin-menu/components/MenuPortal.tsx) 依靠 `key` 在切换时重新挂载。
- `AdminContent` 的快照依赖 TanStack Router 的内部 `stores` 结构。升级路由库后必须运行页面缓存测试。
- 菜单、标签页和角标使用 Jotai 全局 store，以便守卫和接口模块在组件外读取。

登录流程、守卫跳转、接口字段转换和业务插槽留在宿主。对所有后台都适用的菜单、标签页和布局行为才放入本模块。

## 验证

### 仓库内验证

在 Skyroc 仓库根目录运行布局测试和类型检查。

```bash
pnpm --filter @skyroc/web-admin-shell test __tests__/layouts
pnpm --filter @skyroc/web-admin-shell typecheck
```

测试位于 `packages/web/admin/__tests__/layouts`，不会复制到独立项目。

运行 `pnpm --filter admin-example dev`，登录后按下表检查受影响的页面。

| 页面                   | 操作与预期结果                                                           |
| ---------------------- | ------------------------------------------------------------------------ |
| `/function/tab`        | 修改标题后标签立即更新。两个多标签按钮各打开一个标签，侧栏仍高亮当前菜单 |
| `/keep-alive-form`     | 输入内容后切换页面再返回，内容保留。关闭标签后重新打开，内容清空         |
| `/multi-menu`          | 在主题抽屉切换六种布局，多级菜单均能展开和跳转                           |
| `/function/super-page` | 只有 `R_SUPER` 可见，其他角色直接访问时跳到 `/403`                       |
| 任意页面               | 窗口缩小到 576px 以下时侧栏收起，恢复宽度后还原布局                      |

### 独立项目验证

独立项目不含以上测试和示例页。先按[新增菜单页面](../README_zh.md#新增菜单页面)添加路由。在项目根目录启动 `pnpm dev`，待路由树生成后，在另一个终端运行 `pnpm typecheck`。登录后检查菜单、标签页和面包屑。
