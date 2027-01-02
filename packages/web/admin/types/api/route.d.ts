// oxlint-disable unicorn/require-module-specifiers
/**
 * Backend routing types in the Api.Route namespace.
 *
 * 命名空间 Api.Route
 *
 * 后端 API 模块：路由模块
 */
declare global {
  namespace Api.Route {
    /** Complete dynamic route response from the server. 后端返回的完整动态路由结构。 */
    interface BackendRouteResponse {
      /**
       * Home route returned as a string and converted to Router.RoutePath before the layout uses it.
       *
       * 用户首页路由，后端原始响应是字符串，进入布局前再适配成 Router.RoutePath。
       */
      home?: string | null;
      /** Server route tree accessible to the user. 用户可访问的后端路由树。 */
      routes: BackendRoutePayload[];
    }

    /** Raw dynamic route node from the server. 后端动态路由节点的原始响应。 */
    interface BackendRoutePayload {
      /** Child route tree. 子路由树。 */
      children?: BackendRoutePayload[] | null;
      /** Container for route metadata used by Vue and React menu APIs. Vue/React 后端菜单常见的 meta/handle 承载字段。 */
      handle?: BackendRouteHandle | null;
      /** Server menu ID. The runtime falls back to name or path. 后端菜单 ID。没有时使用 name 或 path 作为运行时 id。 */
      id?: number | string | null;
      /** Top-level menu category key. 顶层菜单分类 key。 */
      layout?: Router.MenuCategoryKey | null;
      /** Metadata field for backends that use meta. 兼容常见后端菜单模型中的 meta 字段。 */
      meta?: BackendRouteHandle | null;
      /** Route name from the server. 后端路由名。 */
      name?: string | null;
      /** Parent menu ID. 父级菜单 ID。 */
      parentId?: number | string | null;
      /** Route path from the server. 后端路由路径。 */
      path: string;
      /** Server redirect ignored by the layout menu. 后端重定向字段，布局菜单不会直接消费。 */
      redirect?: string | null;
    }

    /** Default URL search parameter for a dynamic route. 后端动态路由默认携带的 URL search 参数。 */
    interface BackendRouteQuery {
      /** Parameter key. 参数 Key。 */
      key: string;
      /** Parameter value. 参数 Value。 */
      value: string;
    }

    /** Metadata stored in a dynamic route's meta or handle field. 后端动态路由节点的 meta/handle 字段。 */
    interface BackendRouteHandle {
      /** Menu path to highlight for a hidden page. 隐藏页需要激活的菜单路径。 */
      activeMenu?: string | null;
      /** Standard menu badge. 标准菜单 badge。 */
      badge?: Router.MenuBadge | null;
      /** Whether this is a constant route. 是否常量路由。 */
      constant?: boolean | null;
      /** Key for custom menu content. 自定义菜单 extra key。 */
      extra?: Router.Extra | null;
      /** Position among pinned tabs. 固定页签序号。 */
      fixedIndexInTab?: number | null;
      /** Whether to hide this item in the menu. 是否在菜单中隐藏。 */
      hideInMenu?: boolean | null;
      /** External link URL. 外链地址。 */
      href?: string | null;
      /** Translation key. 国际化 key。 */
      i18nKey?: I18n.I18nKey | null;
      /** Iconify icon name. Iconify 图标名。 */
      icon?: string | null;
      /** Whether to cache the page. 是否缓存页面。 */
      keepAlive?: boolean | null;
      /** Local icon name. 本地图标名。 */
      localIcon?: string | null;
      /** Whether the route can open in multiple tabs. 是否允许同一路由多页签。 */
      multiTab?: boolean | null;
      /** Menu sort order. 菜单排序。 */
      order?: number | null;
      /** Default search parameters when navigating from the menu. 点击菜单进入页面时默认携带的 search 参数。 */
      query?: BackendRouteQuery[] | null;
      /** Roles allowed to access this route. 允许访问该路由的角色。 */
      roles?: string[] | null;
      /** Menu title. 菜单标题。 */
      title?: string | null;
      /** Menu item type. 菜单类型。 */
      type?: Router.MenuType | null;
      /** URL for an iframe or external page. Iframe 或外部页面地址。 */
      url?: string | null;
    }

    /** Dynamic route node used by the layout at runtime. 布局运行时消费的动态路由节点。 */
    interface BackendRoute extends Router.Meta {
      children?: BackendRoute[] | null;

      id: string;

      layout?: Router.MenuCategoryKey | null;

      parentId?: string | null;

      path: Router.RoutePath;

      query?: BackendRouteQuery[] | null;
    }
  }
}

export {};
