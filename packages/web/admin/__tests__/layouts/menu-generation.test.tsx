import { addIcon } from '@iconify/react';
import { JotaiProvider } from '@skyroc/core-state';
import { createMemoryHistory, createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { act, render, renderHook, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { normalizeBackendRouteResponse } from '@shell/layouts/features/menus/dynamic-routes';
import { menuGenerator } from '@shell/layouts/features/menus/menu-generator';
import { renderCommonMenus } from '@shell/layouts/features/menus/menu-renderer';
import MenuBadge from '@shell/layouts/features/menus/MenuBadge';
import { hasMatchedRoutePermission } from '@shell/layouts/features/menus/permissions';
import { getQuickReferenceMenuByPath, hasAuthorizedRoutePath, useMenus } from '@shell/layouts/features/menus/use-menus';
import { getAdminLayoutsOptions, setupAdminLayouts } from '@shell/layouts/setup';
import { clearMenuBadgeValues, setMenuBadgeValue } from '@shell/layouts/state/menus/use-admin-menu-badges';

import { setupLayout } from './state/layout-fixture';

const USER: Api.Auth.UserInfo = { buttons: [], nickname: '测试', roles: ['reader'], userId: '1', userName: 'reader' };

beforeEach(() => {
  setupLayout();
  clearMenuBadgeValues();
});

describe('静态菜单', () => {
  it('按层级合并扩展入口，隐藏页保留索引，缺少元数据或权限的页面不入索引', async () => {
    const root = createRootRoute();
    const admin = createRoute({ getParentRoute: () => root, id: 'admin' });
    const group = createRoute({ getParentRoute: () => admin, path: 'reports', staticData: { title: '报表' } });
    const routes = [
      createRoute({ getParentRoute: () => group, path: 'summary', staticData: { menu: { order: 3, type: null } } }),
      createRoute({ getParentRoute: () => group, path: 'detail', staticData: { menu: { hide: true } } }),
      createRoute({ getParentRoute: () => group, path: 'edit', staticData: { permissions: ['editor'] } }),
      createRoute({ getParentRoute: () => group, path: 'internal' })
    ];
    const help = createRoute({ getParentRoute: () => root, path: 'help' });
    const login = createRoute({ getParentRoute: () => root, path: 'login', staticData: { title: '登录' } });
    const routeTree = root.addChildren([admin.addChildren([group.addChildren(routes)]), help, login]);
    createRouter({ history: createMemoryHistory(), routeTree });
    setupAdminLayouts({
      ...getAdminLayoutsOptions(),
      menuCategories: { admin: { key: 'admin', layout: admin.id }, help: { key: 'help', layout: help.id } },
      menuNodeCallback(routeId) {
        if (routeId !== group.id) return [];
        return [
          { id: 'invalid' },
          { menu: { type: 'divider', order: null } },
          {
            path: '/history/',
            menu: { order: 1, type: null },
            children: [
              { id: 'old', menu: { order: 1 }, path: '/old/' },
              { id: 'recent', path: '/recent' }
            ]
          }
        ];
      },
      routeMode: 'static',
      routeTree
    });

    const { result } = renderHook(useMenus, { wrapper: JotaiProvider });
    await act(() => result.current.initMenus(USER));

    expect(result.current.getHomeRoute()).toBe('/home');
    expect(result.current.menus.get('help')).toEqual([]);
    expect(result.current.menus.get('admin')).toMatchObject([
      {
        key: '/reports',
        icon: 'mdi:menu',
        children: [
          { key: 'divider-/reports-0', type: 'divider' },
          { key: '/history', type: 'item', children: [{ key: '/recent' }, { key: '/old' }] },
          { key: '/reports/summary', type: 'item' }
        ]
      }
    ]);
    expect(getQuickReferenceMenuByPath('/reports/detail/')).toMatchObject({ depth: 1, parentKeys: ['/reports'] });
    expect(getQuickReferenceMenuByPath('/old')).toMatchObject({ depth: 2, parentKeys: ['/reports', '/history'] });
    expect(getQuickReferenceMenuByPath('/reports/edit')).toBeNull();
    expect(getQuickReferenceMenuByPath('/reports/internal')).toBeNull();
    expect(getQuickReferenceMenuByPath('/login')).toBeNull();
  });

  it('跳过标识为空的布局分类', () => {
    const root = createRootRoute();
    const layout = createRoute({ getParentRoute: () => root, id: 'unassigned' });
    const page = createRoute({ getParentRoute: () => layout, path: 'home', staticData: { title: '首页' } });
    const routeTree = root.addChildren([layout.addChildren([page])]);
    createRouter({ history: createMemoryHistory(), routeTree });
    setupAdminLayouts({
      ...getAdminLayoutsOptions(),
      menuCategories: { '': { key: '', layout: layout.id } },
      routeMode: 'static',
      routeTree
    });

    const { allMenus, quickReferenceMenus } = menuGenerator.generate();
    expect(allMenus.get('')).toEqual([]);
    expect(quickReferenceMenus.get('')?.size).toBe(0);
  });
});

describe('动态路由和权限', () => {
  it('兼容 meta 和缺省标识，解析参数路径并过滤不可用的首页和菜单关联', () => {
    const root = createRootRoute();
    const orders = createRoute({ getParentRoute: () => root, path: 'orders' });
    const detail = createRoute({ getParentRoute: () => orders, path: '$order_id' });
    const routeTree = root.addChildren([orders.addChildren([detail])]);
    createRouter({ history: createMemoryHistory(), routeTree });

    const normalized = normalizeBackendRouteResponse(
      {
        home: '/missing',
        routes: [
          {
            name: '订单',
            path: '/orders/',
            meta: { activeMenu: '/missing', hideInMenu: true },
            children: [{ path: '/orders/:order_id/', parentId: 0 }]
          }
        ]
      },
      { routeTree }
    );

    expect(normalized.home).toBeNull();
    expect(normalized.routes).toMatchObject([
      {
        id: '订单',
        path: '/orders',
        title: '订单',
        menu: { activeMenu: null, hide: true },
        children: [{ id: '/orders/$order_id', path: '/orders/$order_id', parentId: '0' }]
      }
    ]);
  });

  it('每一级路由均须通过角色校验，同一级的多个角色满足一个即可', () => {
    const matches = [
      {},
      { staticData: { permissions: ['owner', 'reader'] } },
      { staticData: { permissions: ['editor'] } }
    ];
    setupAdminLayouts({ ...getAdminLayoutsOptions(), permissionSuperRole: 'root' });

    expect(hasMatchedRoutePermission(matches)).toBe(false);
    expect(hasMatchedRoutePermission(matches, USER)).toBe(false);
    expect(hasMatchedRoutePermission(matches, { ...USER, roles: ['reader', 'editor'] })).toBe(true);
    expect(hasMatchedRoutePermission(matches, { ...USER, roles: ['root'] })).toBe(true);
  });

  it('没有默认分类时只接收显式分类，增补入口与后端子菜单统一排序', () => {
    setupAdminLayouts({
      ...getAdminLayoutsOptions(),
      menuCategories: {},
      menuNodeCallback: id =>
        id === 'reports'
          ? [
              { id: 'line', menu: { type: 'divider' } },
              { menu: { order: -1 }, path: '/extra/' }
            ]
          : []
    });

    const { allMenus, quickReferenceMenus } = menuGenerator.generate({
      backendRoutes: [
        { id: 'empty', path: '/empty' },
        {
          id: 'reports',
          layout: 'admin',
          menu: { type: null },
          path: '/reports/',
          children: [{ id: 'stats', path: '/stats', menu: { order: 2 } }]
        }
      ]
    });

    expect([...allMenus.keys()]).toEqual(['admin']);
    expect(allMenus.get('admin')).toMatchObject([
      { key: '/reports', type: 'item', children: [{ key: '/extra' }, { key: 'line' }, { key: '/stats' }] }
    ]);
    expect(quickReferenceMenus.get('admin')?.get('/extra')).toMatchObject({ depth: 1, parentKeys: ['/reports'] });
    expect(quickReferenceMenus.get('admin')?.has('line')).toBe(false);
  });

  it('隐藏父级下的子页面不进菜单，但仍可访问', async () => {
    setupLayout([
      { id: 'parent', menu: { hide: true }, path: '/parent', children: [{ id: 'child', path: '/parent/child' }] }
    ]);
    const { result } = renderHook(useMenus, { wrapper: JotaiProvider });
    await act(() => result.current.initMenus(USER));

    expect(result.current.menus.get('admin')).toEqual([]);
    expect(hasAuthorizedRoutePath('/parent/child', USER)).toBe(true);
    expect(getQuickReferenceMenuByPath('/parent/child')).toMatchObject({ depth: 1, parentKeys: ['/parent'] });
  });

  it('扩展入口遵守权限和隐藏配置，无权限的不入索引，隐藏的保留索引', () => {
    setupAdminLayouts({
      ...getAdminLayoutsOptions(),
      menuNodeCallback: id =>
        id === 'reports'
          ? [
              { path: '/secret', permissions: ['editor'] },
              { menu: { hide: true }, path: '/hidden' },
              { id: 'hidden-line', menu: { hide: true, type: 'divider' } },
              { path: '/open', permissions: ['reader'] }
            ]
          : []
    });

    const { allMenus, quickReferenceMenus } = menuGenerator.generate({
      backendRoutes: [{ id: 'reports', path: '/reports' }],
      userInfo: USER
    });

    expect(allMenus.get('admin')?.[0].children?.map(menu => menu.key)).toEqual(['/open']);
    expect([...(quickReferenceMenus.get('admin')?.keys() ?? [])]).toEqual(['/reports', '/hidden', '/open']);
  });

  it('加载失败时保留上次的首页和索引，清空菜单后恢复默认首页并撤销访问', async () => {
    const loadDynamicRoutes = vi.fn(async () => ({
      home: '/work',
      routes: [{ id: 'work', path: '/work', permissions: ['reader'] }]
    }));
    setupAdminLayouts({ ...getAdminLayoutsOptions(), loadDynamicRoutes });
    const { result } = renderHook(useMenus, { wrapper: JotaiProvider });
    await act(() => result.current.initMenus(USER));
    loadDynamicRoutes.mockRejectedValueOnce(new Error('加载失败'));

    await expect(result.current.initMenus(USER)).rejects.toThrow('加载失败');
    expect(result.current.getHomeRoute()).toBe('/work');
    expect(hasAuthorizedRoutePath('/work/', USER)).toBe(true);
    expect(hasAuthorizedRoutePath('/work', null)).toBe(false);

    act(() => result.current.clearMenus());
    expect(result.current.getHomeRoute()).toBe('/home');
    expect(result.current.menus.size).toBe(0);
    expect(hasAuthorizedRoutePath('/work', USER)).toBe(false);
  });

  it('启用动态路由却缺少加载器时报告配置错误', async () => {
    setupAdminLayouts({ ...getAdminLayoutsOptions(), loadDynamicRoutes: undefined });
    const { result } = renderHook(useMenus, { wrapper: JotaiProvider });
    await expect(result.current.initMenus()).rejects.toThrow('loadDynamicRoutes');
  });
});

describe('菜单渲染与角标', () => {
  it('保留分隔线，未注册的扩展不渲染，缺失图标时使用默认图标', () => {
    addIcon('mdi:menu', { body: '<title>菜单图标</title>' });
    const [line, item] = renderCommonMenus([
      { key: 'line', type: 'divider', order: 1 },
      { key: '/work', extra: 'unknown' }
    ]);

    expect(line).toMatchObject({ key: 'line', type: 'divider', label: null, order: 1 });
    expect(item.extra).toBeUndefined();
    render(item.icon);
    expect(screen.getByText('菜单图标')).toBeInTheDocument();
  });

  it.each([
    ['error', 'red'],
    ['info', 'blue'],
    ['primary', 'blue'],
    ['success', 'green'],
    ['warning', 'orange']
  ] as const)('%s 圆点角标无需数值即可展示对应颜色', (variant, color) => {
    const { container } = render(<MenuBadge badge={{ type: 'dot', variant }} />, { wrapper: JotaiProvider });
    const badge = container.querySelector('[data-menu-badge="dot"]');
    expect(badge?.querySelector(`.ant-badge-color-${color}`)).toBeInTheDocument();
  });

  it.each([null, undefined, ''])('显式写入空值 %s 隐藏角标，清除键后恢复静态值', value => {
    render(<MenuBadge badge={{ value: '待办', valueKey: 'alerts' }} />, { wrapper: JotaiProvider });
    expect(screen.getByText('待办')).toBeInTheDocument();

    act(() => setMenuBadgeValue('alerts', value));
    expect(screen.queryByText('待办')).not.toBeInTheDocument();
    act(() => clearMenuBadgeValues(['alerts']));
    expect(screen.getByText('待办')).toBeInTheDocument();
  });
});
