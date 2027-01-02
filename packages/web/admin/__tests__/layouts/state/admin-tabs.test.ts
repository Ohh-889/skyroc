import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useMenus } from '@shell/layouts/features/menus/use-menus';
import { useAdminTab } from '@shell/layouts/state/tabs/use-admin-tab';

import { TAB_ROUTES, createLayoutContext } from './layout-fixture';

const tab = vi.hoisted(() => ({ cache: false }));

vi.mock('@shell/theme', () => ({ useSettingsTheme: () => ({ tab }) }));

async function renderTabs(routes = TAB_ROUTES) {
  const context = await createLayoutContext('/users', routes);
  const { result } = renderHook(useAdminTab, { wrapper: context.wrapper });
  act(() => result.current.initTabStore());

  function ids() {
    return result.current.tabs.map(item => item.id);
  }

  return { ...context, ids, result };
}

afterEach(() => {
  tab.cache = false;
  vi.restoreAllMocks();
});

describe('useAdminTab', () => {
  it('首页固定在首位，同一路由更新完整地址，多开路由按参数保留多个标签', async () => {
    const { ids, result } = await renderTabs();

    expect(result.current.homeTab).toMatchObject({ fixedIndex: 0, id: '/home' });
    expect(result.current.isTabRetain('/home')).toBe(true);
    expect(result.current.isTabRetain('/users')).toBe(false);
    expect(result.current.initHomeTab('/missing')).toBeNull();

    act(() => {
      result.current.addTab('/detail?id=1', '/detail');
      result.current.addTab('/detail?id=2', '/detail', false);
      result.current.addTab('/users?page=2', '/users', false);
      result.current.addTab('/missing', '/missing');
    });
    expect(ids()).toEqual(['/home', '/users', '/detail?id=1', '/detail?id=2']);
    expect(result.current.tabs[1].fullPath).toBe('/users?page=2');
    expect(result.current.activeTabId).toBe('/detail?id=1');

    act(() => result.current.addTab('/home', '/home'));
    expect(result.current.activeTabId).toBe('/home');
    expect(ids()).toHaveLength(4);
  });

  it('重新初始化只恢复仍有权限的缓存，并支持关闭缓存', async () => {
    const routes = [...TAB_ROUTES];
    const { ids, result, storage, wrapper } = await renderTabs(routes);
    act(() => {
      result.current.addTab('/detail?id=2', '/detail');
      result.current.addTab('/logs', '/logs');
      result.current.cacheTabs();
    });
    expect(storage.globalTabs?.map(item => item.id)).toEqual(['/users', '/detail?id=2', '/logs']);

    tab.cache = true;
    const menus = renderHook(useMenus, { wrapper });
    routes.splice(
      routes.findIndex(item => item.id === 'logs'),
      1
    );
    await act(() => menus.result.current.initMenus());
    act(() => result.current.initTabStore());
    expect(ids()).toEqual(['/home', '/users', '/detail?id=2']);

    act(() => menus.result.current.clearMenus());
    act(() => result.current.initTabStore());
    expect(result.current.homeTab).toBeNull();
    expect(ids()).toEqual([]);

    tab.cache = false;
    await act(() => menus.result.current.initMenus());
    act(() => result.current.initTabStore());
    expect(ids()).toEqual(['/home', '/users']);
  });

  it('关闭活跃标签优先跳到右侧，其次左侧，最后回首页', async () => {
    const { ids, navigate, result } = await renderTabs();
    act(() => {
      result.current.addTab('/logs', '/logs');
      result.current.addTab('/detail?id=7', '/detail', false);
    });

    await act(() => result.current.removeActiveTab());
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: '/detail?id=7' });
    act(() => result.current.setActiveTabId('/detail?id=7'));
    await act(() => result.current.removeActiveTab());
    expect(navigate).toHaveBeenNthCalledWith(2, { to: '/users' });
    act(() => result.current.setActiveTabId('/users'));
    await act(() => result.current.removeActiveTab());
    expect(navigate).toHaveBeenNthCalledWith(3, { to: '/home' });
    expect(ids()).toEqual(['/home']);
  });

  it('非活跃标签关闭后不跳转，已失效的标签操作不影响其他标签', async () => {
    const { ids, navigate, result } = await renderTabs();
    act(() => result.current.addTab('/logs', '/logs', false));
    await act(() => result.current.removeTab('/logs'));
    await act(() => result.current.removeTab('/logs'));
    await act(() => result.current.clearLeftTabs('/logs'));
    await act(() => result.current.clearRightTabs('/logs'));
    act(() => {
      result.current.fixTab('/logs');
      result.current.unfixTab('/logs');
      result.current.setTabLabel('已关闭', '/logs');
      result.current.resetTabLabel('/logs');
    });

    expect(ids()).toEqual(['/home', '/users']);
    expect(result.current.activeTabId).toBe('/users');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('固定和取消固定按操作顺序调整位置并重新连续编号', async () => {
    const { ids, result } = await renderTabs();
    act(() => {
      result.current.addTab('/logs', '/logs');
      result.current.addTab('/detail?id=1', '/detail');
    });

    act(() => result.current.fixTab('/users'));
    act(() => result.current.fixTab('/detail?id=1'));
    expect(ids()).toEqual(['/home', '/users', '/detail?id=1', '/logs']);
    expect(result.current.tabs.slice(1).map(item => item.fixedIndex)).toEqual([0, 1, undefined]);
    expect(result.current.isTabRetain('/users')).toBe(true);

    act(() => result.current.unfixTab('/users'));
    expect(ids()).toEqual(['/home', '/detail?id=1', '/users', '/logs']);
    expect(result.current.tabs[1].fixedIndex).toBe(0);
    act(() => result.current.unfixTab('/detail?id=1'));
    expect(result.current.tabs.slice(1).every(item => item.fixedIndex === undefined)).toBe(true);
  });

  it('清空左右标签保留指定标签与固定项，移除活跃项时跳转到最后一个保留项', async () => {
    const { ids, navigate, result } = await renderTabs();
    act(() => result.current.fixTab('/users'));
    act(() => {
      result.current.addTab('/detail?id=1', '/detail');
      result.current.addTab('/logs', '/logs');
      result.current.addTab('/detail?id=2', '/detail');
    });

    await act(() => result.current.clearLeftTabs('/logs'));
    expect(ids()).toEqual(['/home', '/users', '/logs', '/detail?id=2']);
    expect(navigate).not.toHaveBeenCalled();
    await act(() => result.current.clearRightTabs('/logs'));
    expect(ids()).toEqual(['/home', '/users', '/logs']);
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: '/logs' });

    act(() => result.current.setActiveTabId('/logs'));
    await act(() => result.current.clearRightTabs('/home'));
    expect(ids()).toEqual(['/home', '/users']);
    expect(navigate).toHaveBeenLastCalledWith({ to: '/users' });
    await act(() => result.current.clearTabs());
    expect(navigate).toHaveBeenCalledTimes(2);
  });

  it('全部关闭后回到首页', async () => {
    const { ids, navigate, result } = await renderTabs();

    await act(() => result.current.clearTabs());
    expect(ids()).toEqual(['/home']);
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: '/home' });
  });

  it('首页不可用时标签栏照常显示，始终保留一个标签且不跳转', async () => {
    const { ids, navigate, result, storage } = await renderTabs(TAB_ROUTES.filter(route => route.path !== '/home'));
    expect(result.current.homeTab).toBeNull();
    expect(result.current.activeTabId).toBe('/users');
    act(() => result.current.cacheTabs());
    expect(storage.globalTabs?.map(item => item.id)).toEqual(['/users']);

    act(() => result.current.addTab('/logs', '/logs', false));
    expect(ids()).toEqual(['/users', '/logs']);
    expect(result.current.isTabRetain('/users')).toBe(false);

    await act(() => result.current.clearTabs());
    expect(ids()).toEqual(['/users']);
    expect(result.current.isTabRetain('/users')).toBe(true);
    await act(() => result.current.removeActiveTab());
    expect(ids()).toEqual(['/users']);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('按 ID 或当前激活项重置标题时立即恢复路由翻译键或原始文本', async () => {
    const { result } = await renderTabs();
    act(() => result.current.addTab('/logs', '/logs'));
    act(() => {
      result.current.setTabLabel('用户设置', '/users');
      result.current.setTabLabel('操作记录');
    });
    expect(result.current.tabs.slice(1).map(item => item.i18nKey)).toEqual(['用户设置', '操作记录']);

    act(() => {
      result.current.resetTabLabel('/users');
      result.current.resetTabLabel();
    });
    expect(result.current.tabs.slice(1)).toMatchObject([
      { i18nKey: undefined, isCustomLabel: false, label: '用户' },
      { i18nKey: 'route.logs', isCustomLabel: false, label: '日志' }
    ]);
  });

  it('再次访问标签时保留固定状态，自定义标题只在地址不变时保留', async () => {
    const { result } = await renderTabs();
    act(() => result.current.addTab('/logs?page=1', '/logs'));
    act(() => result.current.fixTab('/logs'));
    act(() => result.current.setTabLabel('操作记录', '/logs'));

    act(() => result.current.addTab('/logs?page=1', '/logs'));
    expect(result.current.tabs[1]).toMatchObject({ fixedIndex: 0, i18nKey: '操作记录', id: '/logs' });

    act(() => result.current.addTab('/logs?page=2', '/logs'));
    expect(result.current.tabs[1]).toMatchObject({ fixedIndex: 0, fullPath: '/logs?page=2', i18nKey: 'route.logs' });

    act(() => result.current.unfixTab('/logs'));
    act(() => result.current.addTab('/logs?page=2', '/logs'));
    expect(result.current.isTabRetain('/logs')).toBe(false);
  });

  it('宿主删除缓存后重新初始化，不恢复上个账号的标签', async () => {
    tab.cache = true;
    const { ids, result, storage } = await renderTabs();
    act(() => result.current.addTab('/logs', '/logs'));
    act(() => result.current.cacheTabs());
    delete storage.globalTabs;

    act(() => result.current.initTabStore());
    expect(ids()).toEqual(['/home', '/users']);
  });
});
