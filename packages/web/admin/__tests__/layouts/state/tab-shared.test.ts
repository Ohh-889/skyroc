import { describe, expect, it } from 'vitest';

import {
  extractTabsByAllRoutes,
  filterTabsByIds,
  findTabByRoutePath,
  getAllTabs,
  getFixedTabIds,
  getTabByMenuInfo,
  isTabInTabs,
  reorderFixedTabs
} from '@shell/layouts/state/tabs';

import { setupLayout } from './layout-fixture';

function tab(id: string, fixedIndex?: number | null): App.Global.Tab {
  return { fixedIndex, fullPath: id, id, label: id, routePath: id.split('?')[0] };
}

describe('标签页数据', () => {
  it('首页只保留一份，没有首页时照常显示，固定标签按序号排在普通标签之前，原数组顺序不变', () => {
    const home = tab('/home');
    const tabs = [tab('/a', null), tab('/b', 3), tab('/home'), tab('/c', 0), tab('/d')];

    expect(getAllTabs([tabs[0], tabs[1]], null)).toEqual([tabs[1], tabs[0]]);
    expect(getAllTabs(tabs, home)).toEqual([home, tabs[3], tabs[1], tabs[0], tabs[4]]);
    expect(getFixedTabIds(tabs)).toEqual(['/b', '/c']);

    reorderFixedTabs(tabs);
    expect(tabs.map(item => item.fixedIndex)).toEqual([null, 0, undefined, 1, undefined]);
  });

  it('按路由恢复同一页面的所有多开标签，关闭和查重时精确匹配完整 ID', () => {
    const tabs = [tab('/details'), tab('/detail?id=1'), tab('/detail?id=2')];
    const restored = extractTabsByAllRoutes(['/detail'], tabs);

    expect(restored).toEqual(tabs.slice(1));
    expect(findTabByRoutePath('/detail', tabs)).toBe(tabs[1]);
    expect(findTabByRoutePath('/details', tabs)).toBe(tabs[0]);
    expect(findTabByRoutePath('/missing', tabs)).toBeUndefined();
    expect(isTabInTabs('/detail', restored)).toBe(false);
    expect(isTabInTabs('/detail?id=2', restored)).toBe(true);
    expect(filterTabsByIds(['/detail?id=1'], restored)).toEqual([tabs[2]]);
  });

  it('从菜单生成标签时区分多开模式，保留图标、缓存与标题信息', () => {
    setupLayout();
    const menu = { id: 'detail', key: '/detail', path: '/detail' };
    const fullPath = '/detail?id=42';

    expect(getTabByMenuInfo(menu, menu.path, fullPath)).toMatchObject({
      fullPath,
      icon: 'mdi:menu',
      id: '/detail',
      label: ''
    });

    const configured = {
      ...menu,
      keepAlive: true,
      menu: { icon: 'mdi:user', localIcon: 'avatar' },
      tab: { fixedIndex: 0, multi: true },
      title: '用户详情'
    };
    expect(getTabByMenuInfo(configured, menu.path, fullPath)).toMatchObject({
      fixedIndex: 0,
      icon: 'mdi:user',
      id: fullPath,
      keepAlive: true,
      label: '用户详情',
      localIcon: 'avatar',
      oldLabel: '用户详情',
      routePath: '/detail'
    });
  });
});
