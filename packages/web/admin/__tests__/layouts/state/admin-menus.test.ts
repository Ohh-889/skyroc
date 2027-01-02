import { JotaiProvider } from '@skyroc/core-state';
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getAdminLayoutsOptions, setupAdminLayouts } from '@shell/layouts/setup';
import { clearMenuBadgeValues, useAdminMenuBadges } from '@shell/layouts/state/menus/use-admin-menu-badges';
import { useAdminMenus } from '@shell/layouts/state/menus/use-admin-menus';

import { createLayoutContext } from './layout-fixture';

const ROUTES: Api.Route.BackendRoute[] = [
  { id: 'home', path: '/home' },
  {
    id: 'system',
    path: '/system',
    children: [
      { id: 'accounts', path: '/accounts', children: [{ id: 'users', path: '/users' }] },
      { id: 'logs', path: '/logs' }
    ]
  },
  { id: 'detail', path: '/detail', menu: { activeMenu: '/users', hide: true } },
  { id: 'docs', path: '/docs', layout: 'help', href: 'https://example.org/docs' }
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe('菜单角标', () => {
  it('多个订阅者共享单项和批量更新，支持按键或全部清除', () => {
    const first = renderHook(useAdminMenuBadges, { wrapper: JotaiProvider });
    const second = renderHook(useAdminMenuBadges, { wrapper: JotaiProvider });

    act(() => {
      first.result.current.setMenuBadgeValue('alerts', 3);
      first.result.current.setMenuBadgeValues({ alerts: 0, inbox: '新消息', logs: null });
    });
    expect(second.result.current.badgeValues).toStrictEqual({ alerts: 0, inbox: '新消息', logs: null });

    act(() => second.result.current.clearMenuBadgeValues(['alerts', 'logs', 'missing']));
    expect(first.result.current.badgeValues).toEqual({ inbox: '新消息' });
    act(() => clearMenuBadgeValues());
    expect(second.result.current.badgeValues).toEqual({});
  });
});

describe('useAdminMenus', () => {
  it('隐藏详情页沿用关联菜单的三级选中路径，手动切换后可恢复跟随路由', async () => {
    const { wrapper } = await createLayoutContext('/detail', ROUTES);
    const { result } = renderHook(() => useAdminMenus(), { wrapper });

    expect(result.current).toMatchObject({
      activeFirstLevelMenuKey: '/system',
      activeSecondLevelMenuKey: '/accounts',
      currentMenu: { key: '/detail' },
      isActiveFirstLevelMenuHasChildren: true,
      isActiveSecondLevelMenuHasChildren: true,
      openKeys: ['/system', '/accounts'],
      selectedKey: ['/users']
    });
    expect(result.current.firstLevelMenus.map(menu => menu.key)).toEqual(['/home', '/system']);
    expect(result.current.firstLevelMenus[1]).not.toHaveProperty('children');
    expect(result.current.secondLevelMenus.map(menu => menu.key)).toEqual(['/accounts', '/logs']);
    expect(result.current.childLevelMenus.map(menu => menu.key)).toEqual(['/users']);

    act(() => result.current.changeActiveSecondLevelMenuKey('/logs'));
    expect(result.current.isActiveSecondLevelMenuHasChildren).toBe(false);
    act(() => result.current.changeActiveFirstLevelMenuKey('/home'));
    expect(result.current.isActiveFirstLevelMenuHasChildren).toBe(false);
    act(() => {
      result.current.changeActiveFirstLevelMenuKey();
      result.current.changeActiveSecondLevelMenuKey();
    });
    expect(result.current.childLevelMenus.map(menu => menu.key)).toEqual(['/users']);
  });

  it('选中路由变化时清除临时选择并收起抽屉', async () => {
    const { visit, wrapper } = await createLayoutContext('/detail', ROUTES);
    const { result } = renderHook(() => useAdminMenus(), { wrapper });
    act(() => {
      result.current.setDrawerVisible(true);
      result.current.changeActiveFirstLevelMenuKey('/system');
      result.current.changeActiveSecondLevelMenuKey('/logs');
    });
    expect(result.current.drawerVisible).toBe(true);

    await visit('/home');
    expect(result.current).toMatchObject({
      activeFirstLevelMenuKey: '/home',
      activeSecondLevelMenuKey: '/home',
      drawerVisible: false,
      openKeys: [],
      selectedKey: ['/home']
    });
  });

  it('指定分类后只显示该分类，外链使用独立窗口，未知菜单不跳转', async () => {
    const { navigate, wrapper } = await createLayoutContext('/docs', ROUTES);
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const { rerender, result } = renderHook((category: string) => useAdminMenus(category), {
      initialProps: 'help',
      wrapper
    });

    expect(result.current.menus.map(menu => menu.key)).toEqual(['/docs']);
    result.current.routerPushByKey('/docs');
    expect(open).toHaveBeenCalledExactlyOnceWith('https://example.org/docs', '_blank', 'noopener,noreferrer');

    rerender('missing');
    expect(result.current).toMatchObject({
      childLevelMenus: [],
      firstLevelMenus: [],
      secondLevelMenus: [],
      selectedKey: ['']
    });
    result.current.routerPushByKey('/docs');
    expect(navigate).not.toHaveBeenCalled();
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('内链只携带有效查询参数，重复键取末次值，无参数时省略 search', async () => {
    const { navigate, wrapper } = await createLayoutContext('/home', [
      { id: 'home', path: '/home' },
      {
        id: 'logs',
        path: '/logs',
        query: [
          { key: ' filter ', value: 'old' },
          { key: 'filter', value: 'new' },
          { key: '  ', value: 'ignored' }
        ]
      }
    ]);
    const { result } = renderHook(() => useAdminMenus(), { wrapper });

    result.current.routerPushByKey('/missing');
    expect(navigate).not.toHaveBeenCalled();
    result.current.routerPushByKey('/logs');
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ search: { filter: 'new' }, to: '/logs' });
    result.current.routerPushByKey('/home');
    expect(navigate).toHaveBeenLastCalledWith({ to: '/home' });
  });

  it('分类首页可访问时优先使用，没有权限时沿用全局首页', async () => {
    const { wrapper } = await createLayoutContext('/users', ROUTES);
    const options = getAdminLayoutsOptions();

    function getHome(home?: string) {
      setupAdminLayouts({ ...options, menuCategories: { admin: { home, key: 'admin', layout: 'admin' } } });
      return renderHook(() => useAdminMenus(), { wrapper }).result.current.home;
    }

    expect(getHome('/logs')).toBe('/logs');
    expect(getHome('/forbidden')).toBe('/home');
    expect(getHome()).toBe('/home');
  });

  it('查找一级菜单下的第一个页面时逐层深入，跳过分割线和外链', async () => {
    const { wrapper } = await createLayoutContext('/home', [
      { id: 'home', path: '/home' },
      {
        id: 'system',
        path: '/system',
        children: [
          { id: 'line', path: '/line', menu: { order: 1, type: 'divider' } },
          {
            id: 'links',
            path: '/links',
            menu: { order: 2 },
            children: [{ id: 'docs', path: '/docs', href: 'https://example.org' }]
          },
          { id: 'accounts', path: '/accounts', menu: { order: 3 }, children: [{ id: 'users', path: '/users' }] }
        ]
      },
      { id: 'external', path: '/external', children: [{ id: 'site', path: '/site', href: 'https://example.org' }] }
    ]);
    const { result } = renderHook(() => useAdminMenus(), { wrapper });

    expect(result.current.getFirstPageKey('/system')).toBe('/users');
    expect(result.current.getFirstPageKey('/external')).toBeUndefined();
    expect(result.current.getFirstPageKey('/home')).toBeUndefined();
  });
});
