// oxlint-disable unicorn/require-module-specifiers
/**
 * Backend system management types in the Api.SystemManage namespace.
 *
 * 命名空间 Api.SystemManage
 *
 * 后端 API 模块：系统管理模块
 */
declare global {
  namespace Api.SystemManage {
    /** Convert search form fields into optional, nullable API query parameters. 将查询表单字段转成可选且允许为空的接口查询参数。 */
    type NullableSearchRecord<T> = {
      [K in keyof T]?: T[K] | null;
    };

    /** Common search parameters. 通用搜索参数 */
    type CommonSearchParams = Pick<Api.Common.PaginatingCommonParams, 'current' | 'size'>;

    /** Role. 角色 */
    type Role = Api.Common.CommonRecord<{
      /** Role code. 角色编码 */
      roleCode: string;
      /** Role description. 角色描述 */
      roleDesc: string;
      /** Role name. 角色名称 */
      roleName: string;
    }>;

    /** Role search parameters. 角色搜索参数 */
    type RoleSearchParams = NullableSearchRecord<Pick<Role, 'roleCode' | 'roleName' | 'status'> & CommonSearchParams>;

    /** Role list. 角色列表 */
    type RoleList = Api.Common.PaginatingQueryRecord<Role>;

    /** All roles with a reduced set of fields. 所有角色（简化版） */
    type AllRole = Pick<Role, 'id' | 'roleCode' | 'roleName'>;

    /**
     * Gender codes are "1" for male and "2" for female.
     *
     * 用户性别
     *
     * - "1": 男
     * - "2": 女
     */
    type UserGender = '1' | '2';

    /** User. 用户 */
    type User = Api.Common.CommonRecord<{
      /** User nickname. 用户昵称 */
      nickName: string;
      /** User email address. 用户邮箱 */
      userEmail: string;
      /** User gender. 用户性别 */
      userGender: UserGender | null;
      /** Username. 用户名 */
      userName: string;
      /** User phone number. 用户手机号 */
      userPhone: string;
      /** Role codes assigned to the user. 用户角色编码集合 */
      userRoles: string[];
    }>;

    /** User search parameters. 用户搜索参数 */
    type UserSearchParams = NullableSearchRecord<
      Pick<User, 'nickName' | 'status' | 'userEmail' | 'userGender' | 'userName' | 'userPhone'> & CommonSearchParams
    >;

    /** User list. 用户列表 */
    type UserList = Api.Common.PaginatingQueryRecord<User>;

    /**
     * Menu type codes are "1" for a directory and "2" for a menu.
     *
     * 菜单类型
     *
     * - "1": 目录
     * - "2": 菜单
     */
    type MenuType = '1' | '2';

    /** Menu button. 菜单按钮 */
    type MenuButton = {
      /**
       * Button code used for permission checks.
       *
       * 按钮编码
       *
       * 可用于控制按钮权限
       */
      code: string;
      /** Button description. 按钮描述 */
      desc: string;
    };

    /** Menu route parameter. 菜单路由参数 */
    type MenuRouteQuery = {
      /** Parameter key. 参数 Key */
      key: string;
      /** Parameter value. 参数 Value */
      value: string;
    };

    /** Route properties for a menu item. 菜单的路由属性 */
    interface MenuPropsOfRoute {
      /** Menu path to highlight. 高亮的菜单路径 */
      activeMenu?: Router.RoutePath | null;
      /** Whether this is a constant route. 是否为常量路由 */
      constant?: boolean | null;
      /** Position among pinned tabs. 固定在页签中的序号 */
      fixedIndexInTab?: number | null;
      /** Whether to hide the menu item. 是否隐藏菜单 */
      hideInMenu?: boolean | null;
      /** External link URL. 外链地址 */
      href?: string | null;
      /** Translation key. 国际化键 */
      i18nKey?: I18n.I18nKey | null;
      /** Whether to cache the route. 是否缓存路由 */
      keepAlive?: boolean | null;
      /** Whether the route supports multiple tabs. 是否支持多页签 */
      multiTab?: boolean | null;
      /** Menu sort order. 菜单排序 */
      order?: number | null;
      /** Route parameters. 路由参数 */
      query?: MenuRouteQuery[] | null;
    }

    /** Menu item. 菜单 */
    type Menu = Api.Common.CommonRecord<{
      /** Button list. 按钮列表 */
      buttons?: MenuButton[] | null;
      /** Child menus. 子菜单 */
      children?: Menu[] | null;
      /** Component path. 组件路径 */
      component?: string;
      /** Iconify or local icon name. 图标名称（iconify 图标名或本地图标名） */
      icon: string;
      /** Menu name. 菜单名称 */
      menuName: string;
      /** Menu type. 菜单类型 */
      menuType: MenuType;
      /** Parent menu ID. 父级菜单 ID */
      parentId: number;
      /** Route name. 路由名称 */
      routeName: string;
      /** Route path. 路由路径 */
      routePath: string;
    }> &
      MenuPropsOfRoute;

    /** Menu list. 菜单列表 */
    type MenuList = Api.Common.PaginatingQueryRecord<Menu>;

    /** Menu tree. 菜单树 */
    type MenuTree = {
      /** Child menu tree. 子菜单树 */
      children?: MenuTree[];
      /** Menu ID. 菜单 ID */
      id: number;
      /** Menu label. 菜单标签 */
      label: string;
      /** Parent menu ID. 父级菜单 ID */
      pId: number;
    };
  }
}

export {};
