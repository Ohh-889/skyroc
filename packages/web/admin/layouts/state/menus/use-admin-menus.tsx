/* eslint-disable complexity */
import { atomWithPartial } from '@skyroc/core-state';
import { useNavigate } from '@tanstack/react-router';
import { useUpdateEffect } from 'ahooks';
import { useAtom } from 'jotai';
import { useMemo } from 'react';

import { useAdminLayoutContext } from '../../context';
import { normalizePath } from '../../features/menus/menu-generator';
import type { GeneratedMenu } from '../../features/menus/menu-generator';
import { renderCommonMenus } from '../../features/menus/menu-renderer';
import { useMenus } from '../../features/menus/use-menus';
import { useRoute } from '../../features/use-route';
import { getMenuCategoryHome } from '../../setup';

interface MenusAtom {
  activeFirstLevelMenuKey: string;
  activeSecondLevelMenuKey: string;
  drawerVisible: boolean;
}

const initialState: MenusAtom = {
  activeFirstLevelMenuKey: '',
  activeSecondLevelMenuKey: '',
  drawerVisible: false
};

const EMPTY_GENERATED_MENUS: GeneratedMenu[] = [];

const menusAtom = atomWithPartial(initialState);

export const useAdminMenus = (categoryKey?: string) => {
  const [menuState, setMenuState] = useAtom(menusAtom);
  const { activeFirstLevelMenuKey, activeSecondLevelMenuKey, drawerVisible } = menuState;
  const adminLayoutContext = useAdminLayoutContext();

  const route = useRoute();

  const navigate = useNavigate();

  const { home: globalHome, menus: allMenus, quickReferenceMenus: allQuickReferenceMenus } = useMenus();
  const activeCategoryKey = categoryKey ?? adminLayoutContext.categoryKey;

  const rawMenus = allMenus?.get(activeCategoryKey) || EMPTY_GENERATED_MENUS;
  const menus = useMemo(() => renderCommonMenus(rawMenus), [rawMenus]);
  const quickReferenceMenus = allQuickReferenceMenus?.get(activeCategoryKey);

  // Use the category's home only when the current user can access it.
  // 当前用户能访问分类首页时才使用它，否则沿用全局首页。
  const categoryHome = getMenuCategoryHome(activeCategoryKey);
  const home = categoryHome && quickReferenceMenus?.has(categoryHome) ? categoryHome : globalHome;

  const fullPath = normalizePath(route.originPath) as Router.RoutePath;
  const currentMenu = quickReferenceMenus?.get(fullPath);

  const { activeMenu, hide } = currentMenu?.menu || {};

  const selectedRouteKey = (hide ? activeMenu : currentMenu?.key) || currentMenu?.key || '';
  const activeMenuInfo = activeMenu ? getMenuInfoByPath(activeMenu) : currentMenu;
  const openKeys = activeMenuInfo?.parentKeys || [];

  const selectedKey = [selectedRouteKey];
  const routeFirstLevelMenuKey = openKeys[0] || selectedRouteKey;
  const routeSecondLevelMenuKey = openKeys[1] || selectedRouteKey;
  const derivedActiveFirstLevelMenuKey = activeFirstLevelMenuKey || routeFirstLevelMenuKey;
  const derivedActiveSecondLevelMenuKey = activeSecondLevelMenuKey || routeSecondLevelMenuKey;

  const firstLevelMenus = menus.map(menu => {
    const { children: _, ...rest } = menu;

    return rest;
  });

  const secondLevelMenus = menus.find(item => item?.key === derivedActiveFirstLevelMenuKey)?.children || [];

  const isActiveFirstLevelMenuHasChildren = derivedActiveFirstLevelMenuKey ? Boolean(secondLevelMenus.length) : false;

  const childLevelMenus = secondLevelMenus.find(menu => menu.key === derivedActiveSecondLevelMenuKey)?.children || [];

  const isActiveSecondLevelMenuHasChildren = derivedActiveSecondLevelMenuKey ? Boolean(childLevelMenus.length) : false;

  function routerPushByKey(key: string) {
    const newRoute = quickReferenceMenus?.get(key as Router.RoutePath);

    if (newRoute) {
      if (newRoute.href) {
        window.open(newRoute.href, '_blank', 'noopener,noreferrer');
        return;
      }

      const search = createRouteSearch(newRoute.query);

      if (search) {
        navigate({
          search,
          to: newRoute.path
        });
        return;
      }

      navigate({
        to: newRoute.path
      });
    }
  }

  /** Use the supplied menu or the current route's top-level menu. 可以手动指定菜单或者是默认当前路由的一级菜单 */
  function changeActiveFirstLevelMenuKey(key?: string) {
    setMenuState({ activeFirstLevelMenuKey: key || '' });
  }

  /** Use the supplied menu or the current route's second-level menu. 可以手动指定菜单或者是默认当前路由的二级菜单 */
  function changeActiveSecondLevelMenuKey(key?: string) {
    setMenuState({ activeSecondLevelMenuKey: key || '' });
  }

  /** Find the first page under a top-level menu, skipping external links. 查找一级菜单下的第一个页面，跳过外链。 */
  function getFirstPageKey(firstLevelKey: string) {
    return findFirstPageKey(rawMenus.find(menu => menu.key === firstLevelKey)?.children);
  }

  function setDrawerVisible(visible: boolean) {
    setMenuState({ drawerVisible: visible });
  }

  function getMenuInfoByPath(path: Router.RoutePath) {
    return quickReferenceMenus?.get(path);
  }

  useUpdateEffect(() => {
    setMenuState({
      activeFirstLevelMenuKey: '',
      activeSecondLevelMenuKey: '',
      drawerVisible: false
    });
  }, [selectedRouteKey]);

  return {
    menus,
    home,
    quickReferenceMenus,
    firstLevelMenus,
    secondLevelMenus,
    childLevelMenus,
    activeFirstLevelMenuKey: derivedActiveFirstLevelMenuKey,
    activeSecondLevelMenuKey: derivedActiveSecondLevelMenuKey,
    isActiveFirstLevelMenuHasChildren,
    isActiveSecondLevelMenuHasChildren,
    route,
    openKeys,
    currentMenu,
    activeMenu,
    selectedKey,
    drawerVisible,
    setDrawerVisible,
    routerPushByKey,
    changeActiveFirstLevelMenuKey,
    changeActiveSecondLevelMenuKey,
    getFirstPageKey,
    getMenuInfoByPath
  };
};

function findFirstPageKey(menus: GeneratedMenu[] = []): string | undefined {
  for (const menu of menus) {
    if (menu.children?.length) {
      const key = findFirstPageKey(menu.children);

      if (key) return key;
    } else if (menu.type !== 'divider' && !menu.href) {
      return menu.key;
    }
  }

  return undefined;
}

function createRouteSearch(query: Api.Route.BackendRouteQuery[] | null | undefined) {
  const search: Record<string, string> = {};

  query?.forEach(item => {
    const key = item.key.trim();

    if (key) {
      search[key] = item.value;
    }
  });

  return Object.keys(search).length ? search : undefined;
}
