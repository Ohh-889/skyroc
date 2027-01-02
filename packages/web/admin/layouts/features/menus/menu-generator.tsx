import type { AnyRoute } from '@tanstack/react-router';

import { getAdminLayoutsOptions, getConfiguredCategoryKeys, getMenuCategoryKey } from '../../setup';
import type { MenuNodeConfig } from '../../setup';
import { hasRoutePermission } from './permissions';

export interface GeneratedMenu {
  /** Status badge shown next to the title. 标题旁的状态角标。 */
  badge?: Router.MenuBadge | null;
  /** Visible child menus, already sorted. 已排序的可见子菜单。 */
  children?: GeneratedMenu[];
  /** Key of the app-provided component rendered beside the title. 标题旁自定义组件的注册 key。 */
  extra?: Router.Extra | null;
  /** External link opened instead of navigating. 点击后打开的外链，不走站内跳转。 */
  href?: string | null;
  /** Translation key, takes priority over `title`. 国际化 key，优先于 `title`。 */
  i18nKey?: I18n.I18nKey | null;
  /** Iconify icon, falls back to the configured default. Iconify 图标，缺省时用默认图标。 */
  icon?: string | null;
  /** Unique key: the normalized path, or a generated id for dividers. 唯一标识：规范化后的路径，分割线则为 id。 */
  key: string;
  /** Local SVG icon, takes priority over `icon`. 本地 SVG 图标，优先于 `icon`。 */
  localIcon?: string | null;
  /** Position among siblings, smaller comes first. 同级排序，越小越靠前。 */
  order?: number | null;
  /** Route to navigate to, absent on dividers. 跳转的路由路径，分割线没有。 */
  path?: Router.RoutePath;
  /** Plain title used when there is no translation. 没有翻译时显示的标题。 */
  title?: string | null;
  /** How the entry is rendered: item, group or divider. 渲染形式：菜单项、分组或分割线。 */
  type?: string;
  /** Page embedded by iframe routes. iframe 路由内嵌的页面地址。 */
  url?: string | null;
}

/** Visible menus grouped by category key. 按菜单分类 key 分组的可见菜单。 */
export type GeneratedMenus = Map<string, GeneratedMenu[]>;

export interface GenerateMenuOptions {
  /** Normalized backend routes, only used in dynamic mode. 规范化后的后端路由，仅动态模式使用。 */
  backendRoutes?: Api.Route.BackendRoute[];
  /** Home returned by the backend, only used in dynamic mode. 后端返回的首页，仅动态模式使用。 */
  home?: Router.RoutePath | null;
  /** Current user, used to drop menus they may not access. 当前用户，用于过滤无权限的菜单。 */
  userInfo?: Api.Auth.UserInfo | null;
}

export interface GenerateMenuResult {
  /** Menus to display, without hidden entries. 用于展示的菜单，不含隐藏项。 */
  allMenus: GeneratedMenus;
  /** Resolved home route. 最终生效的首页路由。 */
  home: Router.RoutePath;
  /** Path lookup of every accessible route, including hidden ones. 所有可访问路由的路径索引，含隐藏项。 */
  quickReferenceMenus: Menu.QuickReferenceMenus;
}

/**
 * Common shape that static routes, backend routes and extra menu configs are converted to.
 *
 * 静态路由、后端路由和扩展菜单配置统一转换成的节点。
 */
interface MenuNode extends Partial<Omit<Api.Route.BackendRoute, 'children'>> {
  /** Child nodes, including the ones added by `menuNodeCallback`. 子节点，含 `menuNodeCallback` 追加的节点。 */
  children: MenuNode[];
}

interface BuildMenuContext {
  /** Ancestor keys from the root, its length is the current depth. 从根开始的祖先 key，长度即当前深度。 */
  parentKeys: string[];
  /** Index that collects every accessible route. 收集所有可访问路由的索引。 */
  quickReferenceMenuMap: Menu.QuickReferenceMenuMap;
  /** Current user, used for permission checks. 当前用户，用于权限校验。 */
  userInfo?: Api.Auth.UserInfo | null;
}

export function normalizePath(path: string): string {
  return path.endsWith('/') && path !== '/' ? path.slice(0, -1) : path;
}

function findLayoutRoute(layoutIds: Router.RouteId[]): AnyRoute[] {
  const menuRoutes: AnyRoute[] = [];
  const { routeTree } = getAdminLayoutsOptions();
  const firstLevelRoutes = routeTree.children as AnyRoute[] | undefined;

  firstLevelRoutes?.forEach(firstLevelRoute => {
    if (layoutIds.includes(firstLevelRoute.id)) {
      menuRoutes.push(firstLevelRoute);
    }
  });

  return menuRoutes;
}

function sortMenus(menus: GeneratedMenu[]) {
  return menus.toSorted((a, b) => {
    const orderA = a.order ?? 0;
    const orderB = b.order ?? 0;
    return orderA - orderB;
  });
}

function isGeneratedMenu(menu: GeneratedMenu | null): menu is GeneratedMenu {
  return Boolean(menu);
}

function createEmptyCategoryMaps() {
  const allMenus = new Map<string, GeneratedMenu[]>();
  const quickReferenceMenus = new Map<string, Menu.QuickReferenceMenuMap>();

  getConfiguredCategoryKeys().forEach(categoryKey => {
    allMenus.set(categoryKey, []);
    quickReferenceMenus.set(categoryKey, new Map());
  });

  return {
    allMenus,
    quickReferenceMenus
  };
}

function toExtraNode(config: MenuNodeConfig): MenuNode {
  return {
    ...config,
    children: config.children?.map(toExtraNode) ?? [],
    // An extra divider is purely visual and must not be indexed as a route.
    // 扩展分割线只用于展示，不能作为路由进入索引。
    path: config.menu?.type === 'divider' ? undefined : config.path
  };
}

function getExtraNodes(routeId: Router.RouteId): MenuNode[] {
  const { menuNodeCallback } = getAdminLayoutsOptions();

  return menuNodeCallback?.(routeId).map(toExtraNode) ?? [];
}

function getStaticChildNodes(route: AnyRoute): MenuNode[] {
  const children = Object.values(route.children ?? {}) as AnyRoute[];

  return [...children.flatMap(toStaticNodes), ...getExtraNodes(route.id as Router.RouteId)];
}

/** Routes without static data are skipped with their children. 没有 staticData 的路由连同子级一起跳过。 */
function toStaticNodes(route: AnyRoute): MenuNode[] {
  const { staticData } = route.options;

  if (!staticData) return [];

  return [
    {
      id: route.id,
      children: getStaticChildNodes(route),
      href: staticData.href,
      i18nKey: staticData.i18nKey,
      keepAlive: staticData.keepAlive,
      menu: staticData.menu,
      path: route.fullPath as Router.RoutePath,
      permissions: staticData.permissions,
      query: staticData.query,
      tab: staticData.tab,
      title: staticData.title,
      url: staticData.url
    }
  ];
}

function toBackendNode(route: Api.Route.BackendRoute): MenuNode {
  return {
    ...route,
    children: [...(route.children?.map(toBackendNode) ?? []), ...getExtraNodes(route.id as Router.RouteId)]
  };
}

/** Nodes without a path are only valid as dividers. 没有路径的节点只能是分割线。 */
function buildDivider(node: MenuNode, parentKeys: string[]): GeneratedMenu | null {
  const { hide, order = 0, type } = node.menu ?? {};

  if (type !== 'divider' || hide) return null;

  return {
    key: node.id ?? `divider-${parentKeys.join('-')}-${order ?? 0}`,
    order,
    type: 'divider'
  };
}

/** Menu generator. 菜单生成器 */
class MenuGenerator {
  generate(options: GenerateMenuOptions = {}): GenerateMenuResult {
    const { routeMode } = getAdminLayoutsOptions();

    if (routeMode === 'dynamic') {
      return this.generateDynamicMenus(options);
    }

    return this.generateStaticMenus(options);
  }

  private generateStaticMenus(options: GenerateMenuOptions): GenerateMenuResult {
    const { defaultHome, menuCategories } = getAdminLayoutsOptions();
    const { allMenus, quickReferenceMenus } = createEmptyCategoryMaps();
    const menuCategoryLayouts = getConfiguredCategoryKeys().map(layout => menuCategories[layout].layout);
    const layoutRoutes = findLayoutRoute(menuCategoryLayouts);

    layoutRoutes.forEach(layoutRoute => {
      const menuCategoryKey = getMenuCategoryKey(layoutRoute.id);

      if (!menuCategoryKey) return;

      const quickReferenceMenuMap = quickReferenceMenus.get(menuCategoryKey) ?? new Map();
      const menus = this.buildMenus(getStaticChildNodes(layoutRoute), {
        parentKeys: [],
        quickReferenceMenuMap,
        userInfo: options.userInfo
      });

      quickReferenceMenus.set(menuCategoryKey, quickReferenceMenuMap);
      allMenus.set(menuCategoryKey, menus);
    });

    return {
      allMenus,
      home: defaultHome,
      quickReferenceMenus
    };
  }

  private generateDynamicMenus(options: GenerateMenuOptions): GenerateMenuResult {
    const { defaultHome } = getAdminLayoutsOptions();
    const { allMenus, quickReferenceMenus } = createEmptyCategoryMaps();
    const defaultCategoryKey = getConfiguredCategoryKeys()[0];

    options.backendRoutes?.forEach(route => {
      const categoryKey = route.layout ?? defaultCategoryKey;

      if (!categoryKey) return;

      const quickReferenceMenuMap = quickReferenceMenus.get(categoryKey) ?? new Map();
      const menu = this.buildMenu(toBackendNode(route), {
        parentKeys: [],
        quickReferenceMenuMap,
        userInfo: options.userInfo
      });

      if (menu) {
        allMenus.set(categoryKey, [...(allMenus.get(categoryKey) ?? []), menu]);
      }

      quickReferenceMenus.set(categoryKey, quickReferenceMenuMap);
    });

    allMenus.forEach((menus, categoryKey) => {
      allMenus.set(categoryKey, sortMenus(menus));
    });

    return {
      allMenus,
      home: options.home ?? defaultHome,
      quickReferenceMenus
    };
  }

  private buildMenus(nodes: MenuNode[], context: BuildMenuContext): GeneratedMenu[] {
    return sortMenus(nodes.map(node => this.buildMenu(node, context)).filter(isGeneratedMenu));
  }

  /** Index a node and its children, then return the menu if visible. 为节点及其子级建立索引，可见时返回菜单。 */
  private buildMenu(node: MenuNode, context: BuildMenuContext): GeneratedMenu | null {
    const { parentKeys, quickReferenceMenuMap, userInfo } = context;

    if (!hasRoutePermission(node, userInfo)) return null;

    if (!node.path) return buildDivider(node, parentKeys);

    const path = normalizePath(node.path) as Router.RoutePath;

    quickReferenceMenuMap.set(path, {
      ...node,
      id: node.id ?? path,
      depth: parentKeys.length,
      key: path,
      parentKeys,
      path
    } as Menu.QuickReferenceMenu);

    // Build children before checking `hide`, so pages under a hidden parent stay indexed.
    // 先处理子级再判断 `hide`，保证隐藏父级下的页面仍能进入索引。
    const children = this.buildMenus(node.children, { ...context, parentKeys: [...parentKeys, path] });

    if (node.menu?.hide) return null;

    const { defaultIcon } = getAdminLayoutsOptions();
    const { badge, extra, icon = defaultIcon, localIcon, order = 0, type } = node.menu ?? {};
    const menu: GeneratedMenu = {
      badge,
      extra,
      href: node.href,
      i18nKey: node.i18nKey,
      icon,
      key: path,
      localIcon,
      order,
      path,
      title: node.title,
      type: type ?? 'item',
      url: node.url
    };

    if (children.length) {
      menu.children = children;
    }

    return menu;
  }
}

export const menuGenerator = new MenuGenerator();
